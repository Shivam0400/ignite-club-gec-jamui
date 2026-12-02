import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  generateSecureToken,
  getRequestClientInfo,
  hashPassword,
  hashToken,
  requireRole,
  revokeAllUserSessions,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { sendEmailNotification } from "@/lib/notifications";
import { strongPasswordSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireRole(["SUPER_ADMIN"]);
    const [admins, invitations, roles] = await Promise.all([
      prisma.user.findMany({
        where: {
          deletedAt: null,
          role: { name: { in: ["SUPER_ADMIN", "ADMIN", "FACULTY_COORDINATOR", "TEAM_LEADER"] } },
        },
        select: {
          id: true,
          email: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
          role: { select: { id: true, name: true, displayName: true } },
          profile: { select: { fullName: true, department: true } },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.adminInvitation.findMany({
        include: {
          role: { select: { name: true, displayName: true } },
          invitedBy: { select: { email: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.role.findMany({
        where: { name: { in: ["SUPER_ADMIN", "ADMIN", "FACULTY_COORDINATOR", "TEAM_LEADER"] } },
      }),
    ]);

    return NextResponse.json({ admins, invitations, roles });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load administrators" }, { status: 500 });
  }
}

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "FACULTY_COORDINATOR", "TEAM_LEADER"] as const;

const inviteSchema = z.object({
  mode: z.literal("invite").optional(),
  email: z.string().trim().toLowerCase().email("Valid email address is required"),
  roleName: z.enum(ADMIN_ROLES),
});

const directCreateSchema = z.object({
  mode: z.literal("direct").optional(),
  fullName: z.string().trim().max(100).optional(),
  email: z.string().trim().toLowerCase().email("Valid email address is required"),
  password: strongPasswordSchema,
  roleName: z.enum(ADMIN_ROLES),
  updateExisting: z.boolean().optional().default(false),
});

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const superAdmin = await requireRole(["SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);

    const isDirect = Boolean(body && (body.mode === "direct" || typeof body.password === "string"));

    if (isDirect) {
      const parsed = directCreateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid administrator credentials payload" },
          { status: 400 }
        );
      }

      const { email, password, roleName, updateExisting } = parsed.data;
      const resolvedName =
        parsed.data.fullName && parsed.data.fullName.length >= 2
          ? parsed.data.fullName
          : email.split("@")[0].replace(/[._-]+/g, " ").trim() || "Club Administrator";

      const role = await prisma.role.findUnique({ where: { name: roleName } });
      if (!role) return NextResponse.json({ error: "Role not found" }, { status: 404 });

      const existingUser = await prisma.user.findUnique({
        where: { email },
        include: { role: true, profile: true },
      });

      if (existingUser && !existingUser.deletedAt && !updateExisting) {
        return NextResponse.json(
          {
            error:
              "An active account with this email already exists. Check 'Update password & role if account already exists' or use Active Administrators below.",
          },
          { status: 409 }
        );
      }

      if (existingUser && existingUser.id === superAdmin.id && roleName !== "SUPER_ADMIN") {
        const superAdminCount = await prisma.user.count({
          where: { deletedAt: null, role: { name: "SUPER_ADMIN" } },
        });
        if (superAdminCount <= 1) {
          return NextResponse.json(
            { error: "Cannot remove SUPER_ADMIN role from the sole SUPER_ADMIN account." },
            { status: 400 }
          );
        }
      }

      const passwordHash = await hashPassword(password);
      const { ipAddress } = await getRequestClientInfo();

      const adminUser = await prisma.$transaction(async (tx) => {
        if (existingUser) {
          const updated = await tx.user.update({
            where: { id: existingUser.id },
            data: {
              passwordHash,
              roleId: role.id,
              status: "ACTIVE",
              emailVerified: true,
              emailVerifiedAt: existingUser.emailVerifiedAt ?? new Date(),
              mustChangePassword: false,
              deletedAt: null,
            },
            select: {
              id: true,
              email: true,
              status: true,
              role: { select: { id: true, name: true, displayName: true } },
              profile: { select: { fullName: true, department: true } },
            },
          });
          if (parsed.data.fullName && parsed.data.fullName.length >= 2) {
            await tx.profile.upsert({
              where: { userId: existingUser.id },
              update: { fullName: resolvedName },
              create: { userId: existingUser.id, fullName: resolvedName },
            });
          }
          return updated;
        }

        return tx.user.create({
          data: {
            email,
            passwordHash,
            roleId: role.id,
            status: "ACTIVE",
            emailVerified: true,
            emailVerifiedAt: new Date(),
            mustChangePassword: false,
            profile: {
              create: {
                fullName: resolvedName,
              },
            },
            notificationPref: {
              create: {},
            },
          },
          select: {
            id: true,
            email: true,
            status: true,
            role: { select: { id: true, name: true, displayName: true } },
            profile: { select: { fullName: true, department: true } },
          },
        });
      });

      if (existingUser) {
        await revokeAllUserSessions(existingUser.id);
      }

      await recordAuditLog({
        actorId: superAdmin.id,
        actorEmail: superAdmin.email,
        action: existingUser ? "ADMIN_CREDENTIALS_UPDATED" : "ADMIN_CREATED_DIRECTLY",
        entityType: "User",
        entityId: adminUser.id,
        metadata: { email: adminUser.email, role: role.name, updatedExisting: Boolean(existingUser) },
        ipAddress,
      });

      return NextResponse.json(
        {
          admin: adminUser,
          updatedExisting: Boolean(existingUser),
        },
        { status: existingUser ? 200 : 201 }
      );
    }

    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invitation payload" },
        { status: 400 }
      );
    }

    const role = await prisma.role.findUnique({ where: { name: parsed.data.roleName } });
    if (!role) return NextResponse.json({ error: "Role not found" }, { status: 404 });

    const existingUser = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (existingUser && !existingUser.deletedAt) {
      return NextResponse.json(
        { error: "This email already has an account. Update their role or use Direct Access above." },
        { status: 409 }
      );
    }

    const rawToken = generateSecureToken(32);
    const invite = await prisma.adminInvitation.create({
      data: {
        email: parsed.data.email,
        roleId: role.id,
        invitedById: superAdmin.id,
        tokenHash: hashToken(rawToken),
        status: "PENDING",
        expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
      },
      include: { role: true },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const acceptUrl = `${appUrl}/register?invite=${encodeURIComponent(rawToken)}`;
    const emailRes = await sendEmailNotification({
      to: invite.email,
      subject: `IGNITE Club Administrator Invitation (${role.displayName})`,
      html: `<p>You have been invited as <strong>${role.displayName}</strong> on IGNITE Club Platform.</p><p>Accept invitation: <a href="${acceptUrl}">${acceptUrl}</a></p>`,
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: superAdmin.id,
      actorEmail: superAdmin.email,
      action: "ADMIN_INVITED",
      entityType: "AdminInvitation",
      entityId: invite.id,
      metadata: { invitedEmail: invite.email, role: role.name, emailSent: emailRes.sent },
      ipAddress,
    });

    return NextResponse.json(
      {
        invitation: {
          id: invite.id,
          email: invite.email,
          status: invite.status,
          role: invite.role,
          expiresAt: invite.expiresAt,
        },
        emailSent: emailRes.sent,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to process administrator request" }, { status: 500 });
  }
}

const patchAdminUserSchema = z.object({
  userId: z.string().min(1),
  roleName: z.enum([...ADMIN_ROLES, "MEMBER"]).optional(),
  password: strongPasswordSchema.optional(),
  status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
});

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const superAdmin = await requireRole(["SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);

    if (body?.invitationId) {
      const updated = await prisma.adminInvitation.update({
        where: { id: body.invitationId },
        data: { status: "REVOKED" },
      });

      const { ipAddress } = await getRequestClientInfo();
      await recordAuditLog({
        actorId: superAdmin.id,
        actorEmail: superAdmin.email,
        action: "ADMIN_INVITE_REVOKED",
        entityType: "AdminInvitation",
        entityId: updated.id,
        ipAddress,
      });

      return NextResponse.json({ invitation: updated });
    }

    const parsed = patchAdminUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const { userId, roleName, password, status } = parsed.data;
    const target = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    if (!target || target.deletedAt) {
      return NextResponse.json({ error: "Administrator account not found" }, { status: 404 });
    }

    if (
      target.role.name === "SUPER_ADMIN" &&
      ((roleName && roleName !== "SUPER_ADMIN") || status === "SUSPENDED")
    ) {
      const superAdminCount = await prisma.user.count({
        where: { deletedAt: null, status: "ACTIVE", role: { name: "SUPER_ADMIN" } },
      });
      if (superAdminCount <= 1) {
        return NextResponse.json(
          { error: "Cannot demote or suspend the sole active SUPER_ADMIN account." },
          { status: 400 }
        );
      }
    }

    let roleId: string | undefined;
    if (roleName) {
      const r = await prisma.role.findUnique({ where: { name: roleName } });
      if (!r) return NextResponse.json({ error: "Role not found" }, { status: 404 });
      roleId = r.id;
    }

    const passwordHash = password ? await hashPassword(password) : undefined;
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(roleId ? { roleId } : {}),
        ...(status ? { status } : {}),
        ...(passwordHash ? { passwordHash, mustChangePassword: false } : {}),
      },
      select: {
        id: true,
        email: true,
        status: true,
        role: { select: { id: true, name: true, displayName: true } },
        profile: { select: { fullName: true, department: true } },
      },
    });

    if (passwordHash || status === "SUSPENDED" || roleName === "MEMBER") {
      await revokeAllUserSessions(userId);
    }

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: superAdmin.id,
      actorEmail: superAdmin.email,
      action: passwordHash ? "ADMIN_CREDENTIALS_UPDATED" : "ADMIN_ROLE_UPDATED",
      entityType: "User",
      entityId: userId,
      metadata: {
        email: updated.email,
        role: updated.role.name,
        status: updated.status,
        passwordReset: Boolean(passwordHash),
      },
      ipAddress,
    });

    return NextResponse.json({ admin: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update administrator" }, { status: 500 });
  }
}
