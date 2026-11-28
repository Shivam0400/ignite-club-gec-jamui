import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getCurrentUser,
  getRequestClientInfo,
  requireAuth,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { slugify } from "@/lib/utils";
import { projectSubmissionSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("q")?.trim();
  const featured = searchParams.get("featured");
  const scope = searchParams.get("scope"); // "mine" or "admin"

  const user = await getCurrentUser();

  if (scope === "admin") {
    if (!user || (user.role !== "SUPER_ADMIN" && !user.permissions.includes("projects.review"))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const projects = await prisma.project.findMany({
      where: {
        deletedAt: null,
        ...(category && category !== "ALL" ? { category } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search } },
                { shortDescription: { contains: search } },
              ],
            }
          : {}),
      },
      include: {
        author: { select: { id: true, email: true, profile: { select: { fullName: true } } } },
        submissions: { orderBy: { createdAt: "desc" }, take: 5 },
      },
      orderBy: [{ createdAt: "desc" }],
    });
    return NextResponse.json({ projects });
  }

  if (scope === "mine") {
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const projects = await prisma.project.findMany({
      where: { deletedAt: null, authorId: user.id },
      include: { submissions: { orderBy: { createdAt: "desc" } } },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ projects });
  }

  const projects = await prisma.project.findMany({
    where: {
      deletedAt: null,
      published: true,
      status: "APPROVED",
      ...(category && category !== "ALL" ? { category } : {}),
      ...(featured === "true" ? { featured: true } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search } },
              { shortDescription: { contains: search } },
              { techStack: { contains: search } },
            ],
          }
        : {}),
    },
    include: {
      author: {
        select: {
          id: true,
          profile: { select: { fullName: true, avatarUrl: true, department: true } },
        },
      },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const user = await requireAuth();
    if (user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Active membership required to submit projects." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const parsed = projectSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.title) || `project-${Date.now()}`;
    const existingSlug = await prisma.project.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const project = await prisma.$transaction(async (tx) => {
      const created = await tx.project.create({
        data: {
          title: d.title,
          slug,
          shortDescription: d.shortDescription,
          fullDescription: d.fullDescription,
          category: d.category,
          thumbnailUrl: d.thumbnailUrl || null,
          images: JSON.stringify(d.images),
          techStack: JSON.stringify(d.techStack),
          contributors: JSON.stringify(d.contributors),
          githubUrl: d.githubUrl || null,
          liveDemoUrl: d.liveDemoUrl || null,
          documentationUrl: d.documentationUrl || null,
          authorId: user.id,
          status: "PENDING",
          published: false,
        },
      });

      await tx.projectSubmission.create({
        data: {
          projectId: created.id,
          submittedBy: user.id,
          action: "SUBMITTED",
          notes: "Initial project submission awaiting review.",
        },
      });

      return created;
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "PROJECT_SUBMITTED",
      entityType: "Project",
      entityId: project.id,
      metadata: { title: project.title, category: project.category },
      ipAddress,
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Create project error:", err);
    return NextResponse.json({ error: "Failed to submit project." }, { status: 500 });
  }
}
