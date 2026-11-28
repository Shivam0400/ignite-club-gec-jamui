import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getRequestClientInfo,
  requirePermission,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { notifyActiveMembers } from "@/lib/notifications";

const announcementSchema = z.object({
  title: z.string().trim().min(3).max(160),
  content: z.string().trim().min(5).max(3000),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  audience: z.enum(["ALL", "MEMBERS", "TEAM_LEADERS"]).default("ALL"),
  published: z.boolean().default(true),
  pinned: z.boolean().default(false),
  notifyMembers: z.boolean().default(true),
});

export async function GET() {
  try {
    await requirePermission("announcements.manage");
    const announcements = await prisma.announcement.findMany({
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ announcements });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load announcements" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("announcements.manage");
    const body = await req.json().catch(() => null);
    const parsed = announcementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid announcement data" }, { status: 400 });
    }

    const d = parsed.data;
    const announcement = await prisma.announcement.create({
      data: {
        title: d.title,
        content: d.content,
        priority: d.priority,
        audience: d.audience,
        published: d.published,
        pinned: d.pinned,
      },
    });

    if (d.published && d.notifyMembers) {
      await notifyActiveMembers({
        type: "ANNOUNCEMENT",
        title: d.title,
        message: d.content.slice(0, 180),
        linkUrl: "/dashboard",
        audience: d.audience,
      });
    }

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "ANNOUNCEMENT_CREATED",
      entityType: "Announcement",
      entityId: announcement.id,
      ipAddress,
    });

    return NextResponse.json({ announcement }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to create announcement" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    await requirePermission("announcements.manage");
    const body = await req.json().catch(() => null);
    if (!body?.id) return NextResponse.json({ error: "Missing announcement id" }, { status: 400 });

    const updated = await prisma.announcement.update({
      where: { id: body.id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.content !== undefined ? { content: body.content } : {}),
        ...(body.priority !== undefined ? { priority: body.priority } : {}),
        ...(body.published !== undefined ? { published: Boolean(body.published) } : {}),
        ...(body.pinned !== undefined ? { pinned: Boolean(body.pinned) } : {}),
      },
    });

    return NextResponse.json({ announcement: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update announcement" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    await requirePermission("announcements.manage");
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await prisma.announcement.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete announcement" }, { status: 500 });
  }
}
