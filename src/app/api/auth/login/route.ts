import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  createSession,
  getRequestClientInfo,
  verifyCsrfOrigin,
  verifyPassword,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const { ipAddress, userAgent } = await getRequestClientInfo();
    const rate = checkRateLimit(`login:${ipAddress}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Try again in ${rate.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials format" },
        { status: 400 }
      );
    }

    const { email, password, rememberMe } = parsed.data;
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: true,
        profile: true,
      },
    });

    if (!user || user.deletedAt) {
      await recordAuditLog({
        actorEmail: email,
        action: "USER_LOGIN_FAILED",
        entityType: "Session",
        metadata: { reason: "USER_NOT_FOUND" },
        ipAddress,
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await verifyPassword(user.passwordHash, password);
    if (!valid) {
      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: "USER_LOGIN_FAILED",
        entityType: "Session",
        metadata: { reason: "INVALID_PASSWORD" },
        ipAddress,
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (user.status === "SUSPENDED" || user.status === "REJECTED") {
      return NextResponse.json(
        { error: "Your account is currently suspended or inactive. Contact a club administrator." },
        { status: 403 }
      );
    }

    await createSession(user.id, { rememberMe, userAgent, ipAddress });

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "USER_LOGIN",
      entityType: "Session",
      entityId: user.id,
      metadata: { role: user.role.name, rememberMe },
      ipAddress,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role.name,
        status: user.status,
        emailVerified: user.emailVerified,
        mustChangePassword: user.mustChangePassword,
        fullName: user.profile?.fullName ?? user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
