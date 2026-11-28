import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [entries, rules] = await Promise.all([
    prisma.leaderboardEntry.findMany({
      include: {
        user: {
          select: {
            id: true,
            profile: {
              select: {
                fullName: true,
                avatarUrl: true,
                department: true,
                academicYear: true,
              },
            },
          },
        },
      },
      orderBy: { awardedAt: "desc" },
    }),
    prisma.leaderboardRule.findMany({
      where: { active: true },
      orderBy: { points: "desc" },
    }),
  ]);

  const byUser = new Map<
    string,
    {
      userId: string;
      fullName: string;
      avatarUrl: string | null;
      department: string | null;
      academicYear: string | null;
      totalPoints: number;
      badges: string[];
      achievementsCount: number;
      recentAchievements: Array<{ title: string; category: string; points: number; awardedAt: Date }>;
    }
  >();

  for (const e of entries) {
    const current = byUser.get(e.userId) ?? {
      userId: e.userId,
      fullName: e.user.profile?.fullName || "Club Member",
      avatarUrl: e.user.profile?.avatarUrl || null,
      department: e.user.profile?.department || null,
      academicYear: e.user.profile?.academicYear || null,
      totalPoints: 0,
      badges: [],
      achievementsCount: 0,
      recentAchievements: [],
    };
    current.totalPoints += e.points;
    current.achievementsCount += 1;
    if (e.badge && !current.badges.includes(e.badge)) {
      current.badges.push(e.badge);
    }
    if (current.recentAchievements.length < 5) {
      current.recentAchievements.push({
        title: e.title,
        category: e.category,
        points: e.points,
        awardedAt: e.awardedAt,
      });
    }
    byUser.set(e.userId, current);
  }

  const rankings = Array.from(byUser.values())
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((item, index) => ({
      rank: index + 1,
      ...item,
    }));

  return NextResponse.json({ rankings, rules });
}
