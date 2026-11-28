import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  generateSecureToken,
  getRequestClientInfo,
  hashToken,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { sendEmailNotification } from "@/lib/notifications";

const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email is required"),
});

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const { ipAddress } = await getRequestClientInfo();
    const rate = checkRateLimit(`forgot:${ipAddress}`, 6, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many reset requests. Please retry in ${rate.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    let emailProviderConfigured = Boolean(process.env.RESEND_API_KEY);

    if (user && !user.deletedAt) {
      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

      const emailRes = await sendEmailNotification({
        to: user.email,
        subject: "Reset your IGNITE Club password",
        html: `<p>Use the link below to reset your password (valid for 1 hour):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      });
      emailProviderConfigured = emailRes.sent;

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: "PASSWORD_RESET_REQUESTED",
        entityType: "User",
        entityId: user.id,
        metadata: { emailSent: emailRes.sent },
        ipAddress,
      });
    }

    return NextResponse.json({
      message:
        "If an account exists for that email, password reset instructions have been processed.",
      emailDelivered: emailProviderConfigured,
      note: emailProviderConfigured
        ? undefined
        : "Email delivery provider (RESEND_API_KEY) is not configured in this environment. Contact a Super Admin or configure RESEND_API_KEY to send reset emails.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Failed to process password reset request." }, { status: 500 });
  }
}
