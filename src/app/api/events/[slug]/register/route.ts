import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getRequestClientInfo,
  requireAuth,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { generateRegistrationUid } from "@/lib/utils";
import { eventRegistrationSchema } from "@/lib/validation";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const user = await requireAuth();
    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Your membership account must be active to register for events." },
        { status: 403 }
      );
    }

    const { slug } = await context.params;
    const event = await prisma.event.findFirst({
      where: { OR: [{ id: slug }, { slug }], deletedAt: null, published: true },
      include: {
        _count: {
          select: {
            registrations: { where: { status: { in: ["CONFIRMED", "PENDING"] } } },
          },
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    if (!event.registrationOpen || event.status === "COMPLETED" || event.status === "CANCELLED") {
      return NextResponse.json({ error: "Registrations are closed for this event." }, { status: 400 });
    }

    if (new Date() > event.registrationDeadline) {
      return NextResponse.json({ error: "The registration deadline has passed." }, { status: 400 });
    }

    if (event.maxParticipants && event._count.registrations >= event.maxParticipants) {
      return NextResponse.json({ error: "Maximum participant capacity has been reached." }, { status: 400 });
    }

    const body = await req.json().catch(() => null);
    const parsed = eventRegistrationSchema.safeParse({ ...body, eventId: event.id });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.registrationType === "TEAM") {
      if (!event.allowTeam) {
        return NextResponse.json({ error: "This event only supports individual registration." }, { status: 400 });
      }
      if (!data.teamName) {
        return NextResponse.json({ error: "Team name is required for team registration." }, { status: 400 });
      }
      const totalSize = 1 + data.teamMembers.length;
      if (totalSize < event.minTeamSize || totalSize > event.maxTeamSize) {
        return NextResponse.json(
          { error: `Team size must be between ${event.minTeamSize} and ${event.maxTeamSize} members (including leader).` },
          { status: 400 }
        );
      }
    }

    const existing = await prisma.eventRegistration.findUnique({
      where: {
        eventId_userId: { eventId: event.id, userId: user.id },
      },
    });

    if (existing && existing.status !== "CANCELLED") {
      return NextResponse.json({ error: "You are already registered for this event." }, { status: 409 });
    }

    const status = event.requireApproval ? "PENDING" : "CONFIRMED";
    const registrationUid = generateRegistrationUid("IGN");

    const registration = existing
      ? await prisma.eventRegistration.update({
          where: { id: existing.id },
          data: {
            registrationUid,
            registrationType: data.registrationType,
            teamName: data.teamName || null,
            teamMembers: JSON.stringify(data.teamMembers),
            participantName: data.participantName,
            participantEmail: data.participantEmail,
            department: data.department || null,
            academicYear: data.academicYear || null,
            rollNumber: data.rollNumber || null,
            phone: data.phone || null,
            notes: data.notes || null,
            status,
          },
        })
      : await prisma.eventRegistration.create({
          data: {
            registrationUid,
            eventId: event.id,
            userId: user.id,
            registrationType: data.registrationType,
            teamName: data.teamName || null,
            teamMembers: JSON.stringify(data.teamMembers),
            participantName: data.participantName,
            participantEmail: data.participantEmail,
            department: data.department || null,
            academicYear: data.academicYear || null,
            rollNumber: data.rollNumber || null,
            phone: data.phone || null,
            notes: data.notes || null,
            status,
          },
        });

    await createNotification({
      userId: user.id,
      type: "EVENT",
      title: status === "CONFIRMED" ? `Registration Confirmed: ${event.title}` : `Registration Submitted: ${event.title}`,
      message: `Registration ID: ${registration.registrationUid}. Status: ${status}.`,
      linkUrl: `/dashboard/events`,
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "EVENT_REGISTERED",
      entityType: "EventRegistration",
      entityId: registration.id,
      metadata: { eventId: event.id, registrationUid: registration.registrationUid, status },
      ipAddress,
    });

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Event registration error:", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
