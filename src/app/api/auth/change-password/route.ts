import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  createSession,
  getRequestClientInfo,
  hashPassword,
  requireAuth,
  revokeAllUserSessions,
  verifyCsrfOrigin,
  verifyPassword,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { changePasswordSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const authUser = await requireAuth();
    const body = await req.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid password input" },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({ where: { id: authUser.id } });
    if (!dbUser) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const matches = await verifyPassword(dbUser.passwordHash, parsed.data.currentPassword);
    if (!matches) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }

    const newHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({
      where: { id: dbUser.id },
      data: { passwordHash: newHash, mustChangePassword: false },
    });

    const { ipAddress, userAgent } = await getRequestClientInfo();
    await revokeAllUserSessions(dbUser.id);
    await createSession(dbUser.id, { rememberMe: false, ipAddress, userAgent });

    await recordAuditLog({
      actorId: dbUser.id,
      actorEmail: dbUser.email,
      action: "PASSWORD_CHANGED",
      entityType: "User",
      entityId: dbUser.id,
      ipAddress,
    });

    return NextResponse.json({ message: "Password updated successfully." });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update password." }, { status: 500 });
  }
}
