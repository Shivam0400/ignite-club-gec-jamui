import crypto from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import argon2 from "argon2";
import { prisma } from "@/lib/prisma";
import type { RoleName } from "@/lib/rbac";

const SESSION_COOKIE_NAME = "ignite_session";

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable must be configured in production.");
    }
    return "ignite-dev-fallback-secret-do-not-use-in-prod";
  }
  return secret;
}

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

export function generateSecureToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function signToken(rawToken: string): string {
  const sig = crypto.createHmac("sha256", getAuthSecret()).update(rawToken).digest("hex");
  return `${rawToken}.${sig}`;
}

function verifySignedToken(cookieValue: string): string | null {
  const parts = cookieValue.split(".");
  if (parts.length !== 2) return null;
  const [rawToken, providedSig] = parts;
  if (!rawToken || !providedSig) return null;
  const expectedSig = crypto.createHmac("sha256", getAuthSecret()).update(rawToken).digest("hex");
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return rawToken;
}

export interface AuthUser {
  id: string;
  email: string;
  personalEmail: string | null;
  role: RoleName;
  roleDisplayName: string;
  permissions: string[];
  status: string;
  emailVerified: boolean;
  mustChangePassword: boolean;
  profile: {
    fullName: string;
    avatarUrl: string | null;
    department: string | null;
    academicYear: string | null;
    rollNumber: string | null;
    skills: string[];
    githubUrl: string | null;
    linkedinUrl: string | null;
    portfolioUrl: string | null;
    bio: string | null;
    phone: string | null;
  } | null;
  sessionId: string;
}

export async function createSession(
  userId: string,
  options: { rememberMe?: boolean; userAgent?: string | null; ipAddress?: string | null } = {}
): Promise<string> {
  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const rememberMe = Boolean(options.rememberMe);
  const ttlMs = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttlMs);

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      rememberMe,
      userAgent: options.userAgent ?? null,
      ipAddress: options.ipAddress ?? null,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  const isHttps = (process.env.NEXT_PUBLIC_APP_URL || "").startsWith("https://");
  cookieStore.set(SESSION_COOKIE_NAME, signToken(rawToken), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && isHttps,
    path: "/",
    expires: expiresAt,
  });

  return rawToken;
}

export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (cookieVal) {
    const rawToken = verifySignedToken(cookieVal);
    if (rawToken) {
      await prisma.session.updateMany({
        where: { tokenHash: hashToken(rawToken), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!cookieVal) return null;

  const rawToken = verifySignedToken(cookieVal);
  if (!rawToken) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: {
      user: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: { permission: true },
              },
            },
          },
          profile: true,
        },
      },
    },
  });

  if (!session || session.revokedAt || session.expiresAt <= new Date()) {
    return null;
  }

  const user = session.user;
  if (!user || user.deletedAt || user.status === "SUSPENDED" || user.status === "REJECTED") {
    return null;
  }

  let parsedSkills: string[] = [];
  if (user.profile?.skills) {
    try {
      parsedSkills = JSON.parse(user.profile.skills) as string[];
    } catch {
      parsedSkills = [];
    }
  }

  return {
    id: user.id,
    email: user.email,
    personalEmail: user.personalEmail,
    role: user.role.name as RoleName,
    roleDisplayName: user.role.displayName,
    permissions: user.role.rolePermissions.map((rp) => rp.permission.key),
    status: user.status,
    emailVerified: user.emailVerified,
    mustChangePassword: user.mustChangePassword,
    profile: user.profile
      ? {
          fullName: user.profile.fullName,
          avatarUrl: user.profile.avatarUrl,
          department: user.profile.department,
          academicYear: user.profile.academicYear,
          rollNumber: user.profile.rollNumber,
          skills: parsedSkills,
          githubUrl: user.profile.githubUrl,
          linkedinUrl: user.profile.linkedinUrl,
          portfolioUrl: user.profile.portfolioUrl,
          bio: user.profile.bio,
          phone: user.profile.phone,
        }
      : null,
    sessionId: session.id,
  };
});

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Authentication required", 401);
  }
  return user;
}

export async function requireRole(allowedRoles: RoleName[]): Promise<AuthUser> {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError("Forbidden: insufficient role privileges", 403);
  }
  return user;
}

export async function requirePermission(permissionKey: string): Promise<AuthUser> {
  const user = await requireAuth();
  if (user.role === "SUPER_ADMIN") {
    return user;
  }
  if (!user.permissions.includes(permissionKey)) {
    throw new AuthError(`Forbidden: missing permission '${permissionKey}'`, 403);
  }
  return user;
}

export class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function getRequestClientInfo(): Promise<{ ipAddress: string; userAgent: string }> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  const ipAddress = forwarded ? forwarded.split(",")[0].trim() : hdrs.get("x-real-ip") ?? "127.0.0.1";
  const userAgent = hdrs.get("user-agent") ?? "unknown";
  return { ipAddress, userAgent };
}

export function verifyCsrfOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Same-origin server/API calls without Origin header
  const host = req.headers.get("host");
  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) return true;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (appUrl && originUrl.origin === new URL(appUrl).origin) return true;
    return false;
  } catch {
    return false;
  }
}

// Sliding window rate limiter for sensitive endpoints
const rateLimitStore = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = (rateLimitStore.get(key) ?? []).filter((ts) => ts > windowStart);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateLimitStore.set(key, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  rateLimitStore.set(key, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}
