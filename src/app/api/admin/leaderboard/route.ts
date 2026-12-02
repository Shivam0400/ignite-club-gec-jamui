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
import { invalidatePublicCache } from "@/lib/public-cache";

const awardSchema = z.object({
  action: z.enum(["AWARD_POINTS", "UPDATE_RULE"]).default("AWARD_POINTS"),
  userId: z.string().optional(),
  category: z.enum(["CODING", "HACKATHON", "EVENT", "PROJECT", "CLUB_ACTIVITY"]).optional(),
  title: z.string().trim().min(3).max(150).optional(),
  points: z.number().int().min(1).max(2000).optional(),
  badge: z.string().trim().max(60).optional().or(z.literal("")),
  ruleId: z.string().optional(),
  active: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("leaderboard.manage");
    const body = await req.json().catch(() => null);
    const parsed = awardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid leaderboard payload" }, { status: 400 });
    }

    const d = parsed.data;
    const { ipAddress } = await getRequestClientInfo();

    if (d.action === "UPDATE_RULE" && d.ruleId) {
      const rule = await prisma.leaderboardRule.update({
        where: { id: d.ruleId },
        data: {
          ...(d.points !== undefined ? { points: d.points } : {}),
          ...(d.active !== undefined ? { active: d.active } : {}),
        },
      });
      await recordAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        action: "LEADERBOARD_RULE_UPDATED",
        entityType: "LeaderboardRule",
        entityId: rule.id,
        ipAddress,
      });
      invalidatePublicCache();
      return NextResponse.json({ rule });
    }

    if (!d.userId || !d.category || !d.title || !d.points) {
      return NextResponse.json({ error: "Missing achievement fields" }, { status: 400 });
    }

    const entry = await prisma.leaderboardEntry.create({
      data: {
        userId: d.userId,
        category: d.category,
        title: d.title,
        points: d.points,
        badge: d.badge || null,
        awardedById: admin.id,
      },
    });

    await createNotification({
      userId: d.userId,
      type: "SYSTEM",
      title: `Awarded +${d.points} Leaderboard Points`,
      message: `You earned ${d.points} points for: ${d.title}.`,
      linkUrl: "/leaderboard",
    });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "LEADERBOARD_POINTS_AWARDED",
      entityType: "LeaderboardEntry",
      entityId: entry.id,
      metadata: { targetUserId: d.userId, points: d.points, title: d.title },
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update leaderboard" }, { status: 500 });
  }
}
