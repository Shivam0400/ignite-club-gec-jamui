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
import { invalidatePublicCache } from "@/lib/public-cache";
import { slugify } from "@/lib/utils";
import { learningResourceSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const difficulty = searchParams.get("difficulty");
  const type = searchParams.get("type");
  const search = searchParams.get("q")?.trim();
  const includeAll = searchParams.get("all") === "true";

  const user = await getCurrentUser();
  const canManage =
    includeAll &&
    user &&
    (user.role === "SUPER_ADMIN" || user.permissions.includes("learning.manage"));

  const [resources, categories] = await Promise.all([
    prisma.learningResource.findMany({
      where: {
        deletedAt: null,
        ...(canManage ? {} : { published: true }),
        ...(category && category !== "ALL" ? { category: { slug: category } } : {}),
        ...(difficulty && difficulty !== "ALL" ? { difficulty } : {}),
        ...(type && type !== "ALL" ? { resourceType: type } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search } },
                { description: { contains: search } },
              ],
            }
          : {}),
      },
      include: { category: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
    prisma.learningCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({ resources, categories });
}

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("learning.manage");
    const body = await req.json().catch(() => null);
    const parsed = learningResourceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid learning resource" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.title) || `resource-${Date.now()}`;
    const existingSlug = await prisma.learningResource.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const resource = await prisma.learningResource.create({
      data: {
        title: d.title,
        slug,
        description: d.description,
        content: d.content || null,
        categoryId: d.categoryId,
        difficulty: d.difficulty,
        resourceType: d.resourceType,
        thumbnailUrl: d.thumbnailUrl || null,
        videoUrl: d.videoUrl || null,
        docsUrl: d.docsUrl || null,
        fileUrl: d.fileUrl || null,
        externalUrl: d.externalUrl || null,
        authorName: d.authorName,
        estimatedTime: d.estimatedTime || null,
        featured: d.featured,
        published: d.published,
      },
      include: { category: true },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "LEARNING_RESOURCE_CREATED",
      entityType: "LearningResource",
      entityId: resource.id,
      metadata: { title: resource.title },
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ resource }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to create resource." }, { status: 500 });
  }
}
