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
import { eventSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const category = searchParams.get("category");
  const search = searchParams.get("q")?.trim();
  const featured = searchParams.get("featured");
  const includeAll = searchParams.get("all") === "true";

  const user = includeAll ? await getCurrentUser() : null;
  const canSeeUnpublished =
    includeAll &&
    user &&
    (user.role === "SUPER_ADMIN" || user.permissions.includes("events.manage"));

  const events = await prisma.event.findMany({
    where: {
      deletedAt: null,
      ...(canSeeUnpublished ? {} : { published: true }),
      ...(status && status !== "ALL" ? { status } : {}),
      ...(category && category !== "ALL" ? { category: { slug: category } } : {}),
      ...(featured === "true" ? { featured: true } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search } },
              { summary: { contains: search } },
              { venue: { contains: search } },
            ],
          }
        : {}),
    },
    include: {
      category: true,
      _count: {
        select: {
          registrations: {
            where: { status: { in: ["CONFIRMED", "PENDING"] } },
          },
        },
      },
    },
    orderBy: [{ featured: "desc" }, { startDate: "asc" }],
  });

  const categories = await prisma.eventCategory.findMany({ orderBy: { name: "asc" } });

  return NextResponse.json({ events, categories });
}

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("events.manage");
    const body = await req.json().catch(() => null);
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid event data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = slugify(data.slug || data.title) || `event-${Date.now()}`;
    const existingSlug = await prisma.event.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const event = await prisma.event.create({
      data: {
        title: data.title,
        slug: finalSlug,
        summary: data.summary,
        description: data.description,
        categoryId: data.categoryId,
        bannerUrl: data.bannerUrl || null,
        venue: data.venue,
        mode: data.mode,
        status: data.status,
        published: data.published,
        featured: data.featured,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        registrationDeadline: new Date(data.registrationDeadline),
        registrationOpen: data.registrationOpen,
        requireApproval: data.requireApproval,
        allowTeam: data.allowTeam,
        minTeamSize: data.minTeamSize,
        maxTeamSize: data.maxTeamSize,
        maxParticipants: data.maxParticipants ?? null,
        eligibility: data.eligibility || null,
        rules: data.rules || null,
        guidelines: data.guidelines || null,
        prizes: data.prizes || null,
        organizers: data.organizers || null,
        faqs: JSON.stringify(data.faqs),
        galleryImages: JSON.stringify(data.galleryImages),
      },
      include: { category: true },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "EVENT_CREATED",
      entityType: "Event",
      entityId: event.id,
      metadata: { title: event.title, published: event.published },
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Create event error:", err);
    return NextResponse.json({ error: "Failed to create event." }, { status: 500 });
  }
}
