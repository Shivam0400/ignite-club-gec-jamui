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
import { eventSchema } from "@/lib/validation";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const user = await getCurrentUser();
  const canManage =
    user && (user.role === "SUPER_ADMIN" || user.permissions.includes("events.manage"));

  const event = await prisma.event.findFirst({
    where: {
      OR: [{ slug }, { id: slug }],
      deletedAt: null,
      ...(canManage ? {} : { published: true }),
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
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  let userRegistration = null;
  if (user) {
    userRegistration = await prisma.eventRegistration.findUnique({
      where: {
        eventId_userId: {
          eventId: event.id,
          userId: user.id,
        },
      },
    });
  }

  return NextResponse.json({ event, userRegistration });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("events.manage");
    const { slug } = await context.params;

    const existing = await prisma.event.findFirst({
      where: { OR: [{ id: slug }, { slug }], deletedAt: null },
    });
    if (!existing) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    // Support partial toggles (publish, registrationOpen, featured, status) or full updates
    const partialSchema = eventSchema.partial();
    const parsed = partialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update fields" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.event.update({
      where: { id: existing.id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.summary !== undefined ? { summary: d.summary } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
        ...(d.bannerUrl !== undefined ? { bannerUrl: d.bannerUrl || null } : {}),
        ...(d.venue !== undefined ? { venue: d.venue } : {}),
        ...(d.mode !== undefined ? { mode: d.mode } : {}),
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.published !== undefined ? { published: d.published } : {}),
        ...(d.featured !== undefined ? { featured: d.featured } : {}),
        ...(d.startDate !== undefined ? { startDate: new Date(d.startDate) } : {}),
        ...(d.endDate !== undefined ? { endDate: new Date(d.endDate) } : {}),
        ...(d.registrationDeadline !== undefined
          ? { registrationDeadline: new Date(d.registrationDeadline) }
          : {}),
        ...(d.registrationOpen !== undefined ? { registrationOpen: d.registrationOpen } : {}),
        ...(d.requireApproval !== undefined ? { requireApproval: d.requireApproval } : {}),
        ...(d.allowTeam !== undefined ? { allowTeam: d.allowTeam } : {}),
        ...(d.minTeamSize !== undefined ? { minTeamSize: d.minTeamSize } : {}),
        ...(d.maxTeamSize !== undefined ? { maxTeamSize: d.maxTeamSize } : {}),
        ...(d.maxParticipants !== undefined ? { maxParticipants: d.maxParticipants } : {}),
        ...(d.eligibility !== undefined ? { eligibility: d.eligibility || null } : {}),
        ...(d.rules !== undefined ? { rules: d.rules || null } : {}),
        ...(d.guidelines !== undefined ? { guidelines: d.guidelines || null } : {}),
        ...(d.prizes !== undefined ? { prizes: d.prizes || null } : {}),
        ...(d.organizers !== undefined ? { organizers: d.organizers || null } : {}),
        ...(d.faqs !== undefined ? { faqs: JSON.stringify(d.faqs) } : {}),
        ...(d.galleryImages !== undefined ? { galleryImages: JSON.stringify(d.galleryImages) } : {}),
      },
      include: { category: true },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "EVENT_UPDATED",
      entityType: "Event",
      entityId: updated.id,
      metadata: { title: updated.title, published: updated.published },
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ event: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update event." }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("events.manage");
    const { slug } = await context.params;

    const existing = await prisma.event.findFirst({
      where: { OR: [{ id: slug }, { slug }], deletedAt: null },
    });
    if (!existing) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    await prisma.event.update({
      where: { id: existing.id },
      data: { deletedAt: new Date(), published: false },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "EVENT_DELETED",
      entityType: "Event",
      entityId: existing.id,
      metadata: { title: existing.title },
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete event." }, { status: 500 });
  }
}
