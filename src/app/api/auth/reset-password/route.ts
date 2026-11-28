import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getRequestClientInfo,
  hashPassword,
  hashToken,
  revokeAllUserSessions,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { resetPasswordSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid reset payload" },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(parsed.data.token);
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt <= new Date() || record.user.deletedAt) {
      return NextResponse.json({ error: "Invalid or expired reset token." }, { status: 400 });
    }

    const newHash = await hashPassword(parsed.data.newPassword);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash: newHash, mustChangePassword: false },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    await revokeAllUserSessions(record.userId);
    const { ipAddress } = await getRequestClientInfo();

    await recordAuditLog({
      actorId: record.userId,
      actorEmail: record.user.email,
      action: "PASSWORD_RESET_COMPLETED",
      entityType: "User",
      entityId: record.userId,
      ipAddress,
    });

    return NextResponse.json({ message: "Password updated successfully. Please sign in." });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Unable to reset password." }, { status: 500 });
  }
}
