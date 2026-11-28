import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  generateSecureToken,
  getRequestClientInfo,
  hashToken,
  requireRole,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { sendEmailNotification } from "@/lib/notifications";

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

const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  roleName: z.enum(["SUPER_ADMIN", "ADMIN", "FACULTY_COORDINATOR", "TEAM_LEADER"]),
});

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const superAdmin = await requireRole(["SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);
    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid invitation payload" }, { status: 400 });
    }

    const role = await prisma.role.findUnique({ where: { name: parsed.data.roleName } });
    if (!role) return NextResponse.json({ error: "Role not found" }, { status: 404 });

    const existingUser = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (existingUser && !existingUser.deletedAt) {
      return NextResponse.json(
        { error: "This email already has an account. Update their role from Members Management instead." },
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
    return NextResponse.json({ error: "Failed to create invitation" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const superAdmin = await requireRole(["SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);
    if (!body?.invitationId) {
      return NextResponse.json({ error: "Missing invitationId" }, { status: 400 });
    }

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
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to revoke invitation" }, { status: 500 });
  }
}
