import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getCurrentUser,
  getRequestClientInfo,
  requirePermission,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { learningResourceSchema } from "@/lib/validation";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const canManage =
    user && (user.role === "SUPER_ADMIN" || user.permissions.includes("learning.manage"));

  const resource = await prisma.learningResource.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
      deletedAt: null,
      ...(canManage ? {} : { published: true }),
    },
    include: { category: true },
  });

  if (!resource) {
    return NextResponse.json({ error: "Resource not found" }, { status: 404 });
  }

  let userProgress = null;
  if (user) {
    userProgress = await prisma.learningProgress.findUnique({
      where: { userId_resourceId: { userId: user.id, resourceId: resource.id } },
    });
  }

  return NextResponse.json({ resource, userProgress });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("learning.manage");
    const { id } = await context.params;

    const existing = await prisma.learningResource.findFirst({
      where: { OR: [{ id }, { slug: id }], deletedAt: null },
    });
    if (!existing) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    const body = await req.json().catch(() => null);
    const parsed = learningResourceSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update fields" }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.learningResource.update({
      where: { id: existing.id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.content !== undefined ? { content: d.content || null } : {}),
        ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
        ...(d.difficulty !== undefined ? { difficulty: d.difficulty } : {}),
        ...(d.resourceType !== undefined ? { resourceType: d.resourceType } : {}),
        ...(d.thumbnailUrl !== undefined ? { thumbnailUrl: d.thumbnailUrl || null } : {}),
        ...(d.videoUrl !== undefined ? { videoUrl: d.videoUrl || null } : {}),
        ...(d.docsUrl !== undefined ? { docsUrl: d.docsUrl || null } : {}),
        ...(d.fileUrl !== undefined ? { fileUrl: d.fileUrl || null } : {}),
        ...(d.externalUrl !== undefined ? { externalUrl: d.externalUrl || null } : {}),
        ...(d.authorName !== undefined ? { authorName: d.authorName } : {}),
        ...(d.estimatedTime !== undefined ? { estimatedTime: d.estimatedTime || null } : {}),
        ...(d.featured !== undefined ? { featured: d.featured } : {}),
        ...(d.published !== undefined ? { published: d.published } : {}),
      },
      include: { category: true },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "LEARNING_RESOURCE_UPDATED",
      entityType: "LearningResource",
      entityId: updated.id,
      ipAddress,
    });

    return NextResponse.json({ resource: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update resource" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("learning.manage");
    const { id } = await context.params;

    const existing = await prisma.learningResource.findFirst({
      where: { OR: [{ id }, { slug: id }], deletedAt: null },
    });
    if (!existing) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    await prisma.learningResource.update({
      where: { id: existing.id },
      data: { deletedAt: new Date(), published: false },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "LEARNING_RESOURCE_DELETED",
      entityType: "LearningResource",
      entityId: existing.id,
      ipAddress,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete resource" }, { status: 500 });
  }
}
