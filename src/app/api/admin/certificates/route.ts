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
import { createNotification } from "@/lib/notifications";
import { generateRegistrationUid } from "@/lib/utils";

const certSchema = z.object({
  userId: z.string().min(1),
  eventId: z.string().optional().or(z.literal("")),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  fileUrl: z.string().trim().optional().or(z.literal("")),
});

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("members.manage");
    const body = await req.json().catch(() => null);
    const parsed = certSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid certificate data" }, { status: 400 });
    }

    const d = parsed.data;
    const cert = await prisma.certificate.create({
      data: {
        certificateNo: generateRegistrationUid("CERT"),
        userId: d.userId,
        eventId: d.eventId || null,
        title: d.title,
        description: d.description || null,
        fileUrl: d.fileUrl || null,
      },
    });

    await createNotification({
      userId: d.userId,
      type: "SYSTEM",
      title: `Certificate Issued: ${d.title}`,
      message: `Certificate #${cert.certificateNo} is now available in your member portal.`,
      linkUrl: "/dashboard/certificates",
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "CERTIFICATE_ISSUED",
      entityType: "Certificate",
      entityId: cert.id,
      metadata: { certificateNo: cert.certificateNo, targetUserId: d.userId },
      ipAddress,
    });

    return NextResponse.json({ certificate: cert }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to issue certificate" }, { status: 500 });
  }
}
