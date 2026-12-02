import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getCurrentUser,
  getRequestClientInfo,
  requireAuth,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { invalidatePublicCache } from "@/lib/public-cache";
import { projectSubmissionSchema } from "@/lib/validation";

const reviewSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "CHANGES_REQUESTED", "REJECTED"]).optional(),
  reviewFeedback: z.string().max(1000).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const project = await prisma.project.findFirst({
    where: { OR: [{ id }, { slug: id }], deletedAt: null },
    include: {
      author: {
        select: {
          id: true,
          profile: { select: { fullName: true, avatarUrl: true, department: true, githubUrl: true } },
        },
      },
      submissions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const isReviewer =
    user && (user.role === "SUPER_ADMIN" || user.permissions.includes("projects.review"));
  const isOwner = user && project.authorId === user.id;

  if (!project.published && !isReviewer && !isOwner) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const user = await requireAuth();
    const { id } = await context.params;

    const existing = await prisma.project.findFirst({
      where: { OR: [{ id }, { slug: id }], deletedAt: null },
    });
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const isReviewer =
      user.role === "SUPER_ADMIN" || user.permissions.includes("projects.review");
    const isOwner = existing.authorId === user.id;

    if (!isReviewer && !isOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if review/moderation fields are being modified
    const reviewFieldsPresent =
      "status" in body || "reviewFeedback" in body || "featured" in body || "published" in body;

    if (reviewFieldsPresent && !isReviewer) {
      return NextResponse.json(
        { error: "Only authorized reviewers can approve, reject, or feature projects." },
        { status: 403 }
      );
    }

    if (isOwner && !isReviewer && !["PENDING", "CHANGES_REQUESTED"].includes(existing.status)) {
      return NextResponse.json(
        { error: "Only pending or change-requested submissions can be edited." },
        { status: 400 }
      );
    }

    const contentParsed = projectSubmissionSchema.partial().safeParse(body);
    const reviewParsed = isReviewer ? reviewSchema.safeParse(body) : { success: true as const, data: {} };

    if (!contentParsed.success || !reviewParsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const c = contentParsed.data;
    const r = reviewParsed.data;

    const nextStatus = r.status ?? (isOwner && !isReviewer ? "PENDING" : existing.status);
    const nextPublished =
      r.published !== undefined
        ? r.published
        : nextStatus === "APPROVED" && r.status === "APPROVED"
        ? true
        : nextStatus === "REJECTED"
        ? false
        : existing.published;

    const updated = await prisma.project.update({
      where: { id: existing.id },
      data: {
        ...(c.title !== undefined ? { title: c.title } : {}),
        ...(c.shortDescription !== undefined ? { shortDescription: c.shortDescription } : {}),
        ...(c.fullDescription !== undefined ? { fullDescription: c.fullDescription } : {}),
        ...(c.category !== undefined ? { category: c.category } : {}),
        ...(c.thumbnailUrl !== undefined ? { thumbnailUrl: c.thumbnailUrl || null } : {}),
        ...(c.images !== undefined ? { images: JSON.stringify(c.images) } : {}),
        ...(c.techStack !== undefined ? { techStack: JSON.stringify(c.techStack) } : {}),
        ...(c.contributors !== undefined ? { contributors: JSON.stringify(c.contributors) } : {}),
        ...(c.githubUrl !== undefined ? { githubUrl: c.githubUrl || null } : {}),
        ...(c.liveDemoUrl !== undefined ? { liveDemoUrl: c.liveDemoUrl || null } : {}),
        ...(c.documentationUrl !== undefined ? { documentationUrl: c.documentationUrl || null } : {}),
        ...(isReviewer
          ? {
              status: nextStatus,
              published: nextPublished,
              ...(r.featured !== undefined ? { featured: r.featured } : {}),
              ...(r.reviewFeedback !== undefined ? { reviewFeedback: r.reviewFeedback } : {}),
            }
          : { status: "PENDING" }),
      },
    });

    if (isReviewer && r.status && r.status !== existing.status) {
      await prisma.projectSubmission.create({
        data: {
          projectId: existing.id,
          submittedBy: user.id,
          action: r.status,
          notes: r.reviewFeedback || `Status updated to ${r.status}`,
        },
      });
      await createNotification({
        userId: existing.authorId,
        type: "PROJECT",
        title: `Project ${r.status.replace("_", " ")}: ${updated.title}`,
        message: r.reviewFeedback || `Your project submission status is now ${r.status}.`,
        linkUrl: "/dashboard/projects",
      });
    } else if (isOwner && !isReviewer) {
      await prisma.projectSubmission.create({
        data: {
          projectId: existing.id,
          submittedBy: user.id,
          action: "UPDATED",
          notes: "Project details updated by author.",
        },
      });
    }

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: isReviewer ? "PROJECT_REVIEWED" : "PROJECT_UPDATED",
      entityType: "Project",
      entityId: updated.id,
      metadata: { status: updated.status, published: updated.published },
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ project: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update project." }, { status: 500 });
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
    const user = await requireAuth();
    const { id } = await context.params;
    const existing = await prisma.project.findFirst({
      where: { OR: [{ id }, { slug: id }], deletedAt: null },
    });
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const isReviewer =
      user.role === "SUPER_ADMIN" || user.permissions.includes("projects.review");
    if (!isReviewer && existing.authorId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.project.update({
      where: { id: existing.id },
      data: { deletedAt: new Date(), published: false },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "PROJECT_DELETED",
      entityType: "Project",
      entityId: existing.id,
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete project." }, { status: 500 });
  }
}
