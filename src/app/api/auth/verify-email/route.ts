import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getRequestClientInfo, hashToken, verifyCsrfOrigin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const verifySchema = z.object({
  token: z.string().min(16),
});

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const body = await req.json().catch(() => null);
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification token." }, { status: 400 });
    }

    const tokenHash = hashToken(parsed.data.token);
    const record = await prisma.emailVerificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt <= new Date()) {
      return NextResponse.json({ error: "Verification link is invalid or expired." }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { emailVerified: true, emailVerifiedAt: new Date() },
      }),
      prisma.emailVerificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: record.userId,
      actorEmail: record.user.email,
      action: "EMAIL_VERIFIED",
      entityType: "User",
      entityId: record.userId,
      ipAddress,
    });

    return NextResponse.json({ message: "Email verified successfully." });
  } catch (err) {
    console.error("Verify email error:", err);
    return NextResponse.json({ error: "Email verification failed." }, { status: 500 });
  }
}
