import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getCurrentUser,
  getRequestClientInfo,
  requirePermission,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { invalidatePublicCache } from "@/lib/public-cache";

const teamMemberSchema = z.object({
  id: z.string().optional(),
  teamId: z.string().min(1),
  name: z.string().trim().min(2).max(100),
  designation: z.string().trim().min(2).max(100),
  department: z.string().trim().max(80).optional().or(z.literal("")),
  academicYear: z.string().trim().max(40).optional().or(z.literal("")),
  bio: z.string().trim().max(500).optional().or(z.literal("")),
  photoUrl: z.string().trim().optional().or(z.literal("")),
  skills: z.array(z.string()).default([]),
  githubUrl: z.string().trim().url().optional().or(z.literal("")),
  linkedinUrl: z.string().trim().url().optional().or(z.literal("")),
  portfolioUrl: z.string().trim().url().optional().or(z.literal("")),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeAll = searchParams.get("all") === "true";
  const user = includeAll ? await getCurrentUser() : null;
  const canManage =
    includeAll && user && (user.role === "SUPER_ADMIN" || user.permissions.includes("team.manage"));

  const teams = await prisma.team.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      members: {
        where: canManage ? {} : { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  return NextResponse.json({ teams });
}

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("team.manage");
    const body = await req.json().catch(() => null);
    const parsed = teamMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid team member data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const member = await prisma.teamMember.create({
      data: {
        teamId: d.teamId,
        name: d.name,
        designation: d.designation,
        department: d.department || null,
        academicYear: d.academicYear || null,
        bio: d.bio || null,
        photoUrl: d.photoUrl || null,
        skills: JSON.stringify(d.skills),
        githubUrl: d.githubUrl || null,
        linkedinUrl: d.linkedinUrl || null,
        portfolioUrl: d.portfolioUrl || null,
        featured: d.featured,
        published: d.published,
        sortOrder: d.sortOrder,
      },
      include: { team: true },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "TEAM_MEMBER_ADDED",
      entityType: "TeamMember",
      entityId: member.id,
      metadata: { name: member.name, designation: member.designation },
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ member }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to add team member" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("team.manage");
    const body = await req.json().catch(() => null);
    const parsed = teamMemberSchema.partial().extend({ id: z.string().min(1) }).safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid team member update" }, { status: 400 });
    }
    const d = parsed.data;

    const updated = await prisma.teamMember.update({
      where: { id: d.id },
      data: {
        ...(d.teamId !== undefined ? { teamId: d.teamId } : {}),
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.designation !== undefined ? { designation: d.designation } : {}),
        ...(d.department !== undefined ? { department: d.department || null } : {}),
        ...(d.academicYear !== undefined ? { academicYear: d.academicYear || null } : {}),
        ...(d.bio !== undefined ? { bio: d.bio || null } : {}),
        ...(d.photoUrl !== undefined ? { photoUrl: d.photoUrl || null } : {}),
        ...(d.skills !== undefined ? { skills: JSON.stringify(d.skills) } : {}),
        ...(d.githubUrl !== undefined ? { githubUrl: d.githubUrl || null } : {}),
        ...(d.linkedinUrl !== undefined ? { linkedinUrl: d.linkedinUrl || null } : {}),
        ...(d.portfolioUrl !== undefined ? { portfolioUrl: d.portfolioUrl || null } : {}),
        ...(d.featured !== undefined ? { featured: d.featured } : {}),
        ...(d.published !== undefined ? { published: d.published } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
      },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "TEAM_MEMBER_UPDATED",
      entityType: "TeamMember",
      entityId: updated.id,
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ member: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update team member" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("team.manage");
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing member id" }, { status: 400 });
    }

    await prisma.teamMember.delete({ where: { id } });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "TEAM_MEMBER_DELETED",
      entityType: "TeamMember",
      entityId: id,
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to remove team member" }, { status: 500 });
  }
}
