import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getRequestClientInfo,
  requireAuth,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";

const updateRegSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "REJECTED", "CANCELLED"]).optional(),
  checkedIn: z.boolean().optional(),
});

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
    const body = await req.json().catch(() => null);
    const parsed = updateRegSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid registration update" }, { status: 400 });
    }

    const reg = await prisma.eventRegistration.findUnique({
      where: { id },
      include: { event: true },
    });
    if (!reg) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }

    const isAdmin =
      user.role === "SUPER_ADMIN" || user.permissions.includes("registrations.manage");

    if (!isAdmin) {
      // Members can only cancel their own registration before event starts
      if (reg.userId !== user.id || parsed.data.status !== "CANCELLED" || parsed.data.checkedIn !== undefined) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (new Date() >= reg.event.startDate) {
        return NextResponse.json(
          { error: "Cannot cancel after the event has started." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.eventRegistration.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.checkedIn !== undefined && isAdmin ? { checkedIn: parsed.data.checkedIn } : {}),
      },
    });

    if (isAdmin && parsed.data.status && parsed.data.status !== reg.status) {
      await createNotification({
        userId: reg.userId,
        type: "EVENT",
        title: `Event Registration ${parsed.data.status}`,
        message: `Your registration (${reg.registrationUid}) for ${reg.event.title} is now ${parsed.data.status}.`,
        linkUrl: "/dashboard/events",
      });
    }

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "REGISTRATION_UPDATED",
      entityType: "EventRegistration",
      entityId: updated.id,
      metadata: { status: updated.status, checkedIn: updated.checkedIn },
      ipAddress,
    });

    return NextResponse.json({ registration: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update registration." }, { status: 500 });
  }
}
