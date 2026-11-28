import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getRequestClientInfo,
  requirePermission,
  revokeAllUserSessions,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";

export async function GET(req: Request) {
  try {
    await requirePermission("members.manage");
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const users = await prisma.user.findMany({
      where: {
        deletedAt: null,
        ...(status && status !== "ALL" ? { status } : {}),
        ...(q
          ? {
              OR: [
                { email: { contains: q } },
                { profile: { fullName: { contains: q } } },
                { profile: { rollNumber: { contains: q } } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        email: true,
        personalEmail: true,
        status: true,
        emailVerified: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { id: true, name: true, displayName: true } },
        profile: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
    return NextResponse.json({ members: users, roles });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load members" }, { status: 500 });
  }
}

const patchMemberSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "REJECTED"]).optional(),
  roleName: z.enum(["SUPER_ADMIN", "ADMIN", "FACULTY_COORDINATOR", "TEAM_LEADER", "MEMBER"]).optional(),
});

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("members.manage");
    const body = await req.json().catch(() => null);
    const parsed = patchMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid member update" }, { status: 400 });
    }

    const { userId, status, roleName } = parsed.data;
    const target = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    if (!target || target.deletedAt) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Protect SUPER_ADMIN integrity
    if (
      (roleName && ["SUPER_ADMIN", "ADMIN"].includes(roleName)) ||
      target.role.name === "SUPER_ADMIN"
    ) {
      if (admin.role !== "SUPER_ADMIN") {
        return NextResponse.json(
          { error: "Only SUPER_ADMIN can assign or modify administrator roles." },
          { status: 403 }
        );
      }
    }

    if (target.id === admin.id && roleName && roleName !== "SUPER_ADMIN") {
      const superAdminCount = await prisma.user.count({
        where: { deletedAt: null, role: { name: "SUPER_ADMIN" } },
      });
      if (superAdminCount <= 1) {
        return NextResponse.json(
          { error: "Cannot demote the sole SUPER_ADMIN account." },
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

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(status ? { status } : {}),
        ...(roleId ? { roleId } : {}),
      },
      select: {
        id: true,
        email: true,
        status: true,
        role: { select: { name: true, displayName: true } },
      },
    });

    if (status === "SUSPENDED" || status === "REJECTED") {
      await revokeAllUserSessions(userId);
    }

    if (status && status !== target.status) {
      await createNotification({
        userId,
        type: "MEMBERSHIP",
        title: `Membership Status Updated: ${status}`,
        message: `An administrator updated your IGNITE membership status to ${status}.`,
        linkUrl: "/dashboard",
      });
    }

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: roleName ? "MEMBER_ROLE_UPDATED" : "MEMBER_STATUS_UPDATED",
      entityType: "User",
      entityId: userId,
      metadata: { status: updated.status, role: updated.role.name },
      ipAddress,
    });

    return NextResponse.json({ member: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update member" }, { status: 500 });
  }
}
