import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  getRequestClientInfo,
  hashPassword,
  hashToken,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { strongPasswordSchema } from "@/lib/validation";

const acceptInviteSchema = z.object({
  token: z.string().min(16),
  fullName: z.string().trim().min(2).max(100),
  password: strongPasswordSchema,
  department: z.string().trim().min(2).max(80).optional().default("Administration"),
});

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const parsed = acceptInviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invitation data" },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(parsed.data.token);
    const invite = await prisma.adminInvitation.findUnique({
      where: { tokenHash },
      include: { role: true },
    });

    if (!invite || invite.status !== "PENDING" || invite.expiresAt <= new Date()) {
      return NextResponse.json({ error: "Invitation is invalid or expired." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email: invite.email } });
    if (existing) {
      return NextResponse.json({ error: "An account for this email already exists." }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: invite.email,
          passwordHash,
          roleId: invite.roleId,
          status: "ACTIVE",
          emailVerified: true,
          emailVerifiedAt: new Date(),
          profile: {
            create: {
              fullName: parsed.data.fullName,
              department: parsed.data.department,
              skills: "[]",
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
      });

      await tx.adminInvitation.update({
        where: { id: invite.id },
        data: { status: "ACCEPTED", acceptedAt: new Date() },
      });

      return created;
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "ADMIN_INVITE_ACCEPTED",
      entityType: "AdminInvitation",
      entityId: invite.id,
      metadata: { assignedRole: invite.role.name },
      ipAddress,
    });

    return NextResponse.json({ message: "Administrator account activated. You can now sign in." }, { status: 201 });
  } catch (err) {
    console.error("Accept invite error:", err);
    return NextResponse.json({ error: "Failed to accept invitation." }, { status: 500 });
  }
}
