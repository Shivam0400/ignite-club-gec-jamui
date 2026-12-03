import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  generateSecureToken,
  getRequestClientInfo,
  hashPassword,
  hashToken,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { createNotification, sendEmailNotification } from "@/lib/notifications";
import { registerSchema } from "@/lib/validation";
import { getSiteUrl } from "@/lib/seo";
import {
  buildMemberWelcomeEmailHtml,
  buildNewMemberAdminNoticeHtml,
  resolveClubEmail,
} from "@/lib/email-templates";

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const { ipAddress } = await getRequestClientInfo();
    const rate = checkRateLimit(`register:${ipAddress}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many registration attempts. Retry in ${rate.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    // Explicitly block any client-supplied privilege escalation fields
    if ("role" in body || "roleId" in body || "isAdmin" in body) {
      await recordAuditLog({
        action: "PRIVILEGE_ESCALATION_BLOCKED",
        entityType: "User",
        ipAddress,
        metadata: { endpoint: "/api/auth/register" },
      });
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const memberRole = await prisma.role.findUnique({ where: { name: "MEMBER" } });
    if (!memberRole) {
      return NextResponse.json({ error: "System roles are not initialized." }, { status: 500 });
    }

    const settings = await prisma.websiteSetting.findUnique({ where: { key: "global" } });
    const requireApproval = settings?.requireMemberApproval ?? false;
    const initialStatus = requireApproval ? "PENDING" : "ACTIVE";

    const passwordHash = await hashPassword(data.password);
    const verifyToken = generateSecureToken(32);
    const verifyTokenHash = hashToken(verifyToken);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: data.email,
          personalEmail: data.personalEmail || null,
          passwordHash,
          roleId: memberRole.id,
          status: initialStatus,
          emailVerified: false,
          profile: {
            create: {
              fullName: data.fullName,
              department: data.department,
              academicYear: data.academicYear,
              rollNumber: data.rollNumber,
              skills: JSON.stringify(data.skills),
              githubUrl: data.githubUrl || null,
              linkedinUrl: data.linkedinUrl || null,
            },
          },
          notificationPref: {
            create: {
              inAppEvents: true,
              inAppProjects: true,
              inAppAnnouncements: true,
              emailNotifications: true,
            },
          },
        },
        include: { profile: true },
      });

      await tx.emailVerificationToken.create({
        data: {
          userId: created.id,
          tokenHash: verifyTokenHash,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });

      return created;
    });

    const siteUrl = getSiteUrl();
    const clubEmail = resolveClubEmail(settings?.contactEmail);
    const verifyLink = `${siteUrl}/login?verifyToken=${encodeURIComponent(verifyToken)}`;
    const welcomeHtml = buildMemberWelcomeEmailHtml({
      siteUrl,
      fullName: data.fullName,
      email: user.email,
      department: data.department,
      academicYear: data.academicYear,
      rollNumber: data.rollNumber,
      requireApproval,
      verifyLink,
      clubEmail,
    });

    const memberRecipients = [
      user.email,
      ...(data.personalEmail && data.personalEmail !== user.email ? [data.personalEmail] : []),
    ];

    const emailResponses = await Promise.all([
      ...memberRecipients.map((recipient) =>
        sendEmailNotification({
          to: recipient,
          replyTo: clubEmail,
          subject: "Thank you for joining IGNITE Technical & Innovation Club — GEC Jamui",
          html: welcomeHtml,
        })
      ),
      sendEmailNotification({
        to: clubEmail,
        replyTo: user.email,
        subject: `[IGNITE Member Joined] ${data.fullName} (${data.department})`,
        html: buildNewMemberAdminNoticeHtml({
          siteUrl,
          fullName: data.fullName,
          email: user.email,
          department: data.department,
          academicYear: data.academicYear,
          rollNumber: data.rollNumber,
          status: initialStatus,
        }),
      }),
    ]);

    const memberEmailResults = emailResponses.slice(0, memberRecipients.length);
    const emailResult =
      memberEmailResults.find((r) => r.sent) || memberEmailResults[0];

    await createNotification({
      userId: user.id,
      type: "MEMBERSHIP",
      title: requireApproval ? "Membership Application Received" : "Welcome to IGNITE Technical & Innovation Club",
      message: requireApproval
        ? "Your membership registration is pending administrator approval."
        : "Your member account is active. Explore upcoming events, projects, and learning roadmaps.",
      linkUrl: "/dashboard",
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "USER_REGISTERED",
      entityType: "User",
      entityId: user.id,
      metadata: { role: "MEMBER", status: initialStatus, emailSent: emailResult.sent },
      ipAddress,
    });

    return NextResponse.json(
      {
        message: requireApproval
          ? "Registration submitted and pending administrator approval."
          : emailResult.sent
            ? "Account created successfully! Check your inbox for a welcome & verification email."
            : "Account created successfully. You can now sign in.",
        status: initialStatus,
        emailVerificationSent: emailResult.sent,
        emailProviderStatus: emailResult.sent ? "sent" : emailResult.reason,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
