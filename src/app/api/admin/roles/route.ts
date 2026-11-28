import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getRequestClientInfo,
  requireRole,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  try {
    await requireRole(["SUPER_ADMIN"]);
    const [roles, permissions] = await Promise.all([
      prisma.role.findMany({
        include: {
          rolePermissions: { include: { permission: true } },
          _count: { select: { users: { where: { deletedAt: null } } } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.permission.findMany({ orderBy: [{ module: "asc" }, { key: "asc" }] }),
    ]);

    return NextResponse.json({ roles, permissions });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load roles" }, { status: 500 });
  }
}

const updateRolePermsSchema = z.object({
  roleId: z.string().min(1),
  permissionIds: z.array(z.string()),
});

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const superAdmin = await requireRole(["SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);
    const parsed = updateRolePermsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid role permission update" }, { status: 400 });
    }

    const role = await prisma.role.findUnique({ where: { id: parsed.data.roleId } });
    if (!role) return NextResponse.json({ error: "Role not found" }, { status: 404 });
    if (role.name === "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "SUPER_ADMIN always retains full permissions." },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId: role.id } }),
      ...(parsed.data.permissionIds.length > 0
        ? [
            prisma.rolePermission.createMany({
              data: parsed.data.permissionIds.map((permissionId) => ({
                roleId: role.id,
                permissionId,
              })),
            }),
          ]
        : []),
    ]);

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: superAdmin.id,
      actorEmail: superAdmin.email,
      action: "ROLE_PERMISSIONS_UPDATED",
      entityType: "Role",
      entityId: role.id,
      metadata: { role: role.name, count: parsed.data.permissionIds.length },
      ipAddress,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update role permissions" }, { status: 500 });
  }
}
