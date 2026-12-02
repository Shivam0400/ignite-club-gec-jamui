import type { Metadata } from "next";
import { Award, Medal, Trophy } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SpotlightCard } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leaderboard",
  description:
    "Coding competition, hackathon, project contribution, and club participation leaderboard for IGNITE Technical & Innovation Club.",
};

export default async function LeaderboardPage() {
  const [entries, rules] = await Promise.all([
    prisma.leaderboardEntry.findMany({
      include: {
        user: {
          select: {
            id: true,
            profile: {
              select: { fullName: true, department: true, academicYear: true },
            },
          },
        },
      },
      orderBy: { awardedAt: "desc" },
    }),
    prisma.leaderboardRule.findMany({ where: { active: true }, orderBy: { points: "desc" } }),
  ]);

  const byUser = new Map<
    string,
    {
      userId: string;
      fullName: string;
      department: string | null;
      academicYear: string | null;
      totalPoints: number;
      badges: string[];
      achievementsCount: number;
    }
  >();

  for (const e of entries) {
    const cur = byUser.get(e.userId) ?? {
      userId: e.userId,
      fullName: e.user.profile?.fullName || "Club Member",
      department: e.user.profile?.department || null,
      academicYear: e.user.profile?.academicYear || null,
      totalPoints: 0,
      badges: [],
      achievementsCount: 0,
    };
    cur.totalPoints += e.points;
    cur.achievementsCount += 1;
    if (e.badge && !cur.badges.includes(e.badge)) cur.badges.push(e.badge);
    byUser.set(e.userId, cur);
  }

  const rankings = Array.from(byUser.values()).sort((a, b) => b.totalPoints - a.totalPoints);

  return (
    <PublicShell>
      <PageHeroBanner
        eyebrow="Merit & Contributions"
        title="Coding & Contribution"
        highlight="Leaderboard"
        description="Verified rankings calculated exclusively from recorded achievements, approved projects, event attendance, and authorized administrator awards."
        breadcrumbLabel="Leaderboard"
        rightSlot={
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-3 backdrop-blur-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFB347]/35 bg-[#FFB347]/12 text-[#FFB347]">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-[var(--text-primary)]">
                {rankings.length} Ranked
              </p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                {rules.length} Active Point Rules
              </p>
            </div>
          </div>
        }
      />

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-8">
          {rankings.length === 0 ? (
            <SpotlightCard className="rounded-2xl p-10 text-center">
              <Trophy className="mx-auto h-10 w-10 text-[#FFB347]" />
              <h2 className="mt-3 font-heading text-xl font-semibold text-[var(--text-primary)]">
                No Recorded Achievements Yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                IGNITE never displays fabricated rankings or scores. Points appear here automatically as members compete, ship approved projects, and earn verified awards.
              </p>
            </SpotlightCard>
          ) : (
            <div className="ignite-card overflow-hidden rounded-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] font-mono text-xs text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-5 py-3.5">Rank</th>
                      <th className="px-5 py-3.5">Member</th>
                      <th className="px-5 py-3.5">Badges</th>
                      <th className="px-5 py-3.5 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {rankings.map((r, i) => (
                      <tr key={r.userId} className="transition hover:bg-[var(--bg-elevated)]/45">
                        <td className="px-5 py-3.5 font-mono font-bold text-[#FFB347]">
                          #{i + 1}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[var(--text-primary)]">{r.fullName}</p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {[r.department, r.academicYear].filter(Boolean).join(" • ") || "GEC Jamui"}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {r.badges.map((b) => (
                              <span
                                key={b}
                                className="inline-flex items-center gap-1 rounded-full bg-[#FF6B2C]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#FFB347]"
                              >
                                <Medal className="h-3 w-3" /> {b}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-base font-bold text-[#FF6B2C]">
                          {r.totalPoints}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4">
          <SpotlightCard className="rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--text-primary)]">
              <Award className="h-5 w-5 text-[#FF6B2C]" /> Points System Rules
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Configurable by Super Admin &amp; Club Administrators.
            </p>
            <div className="mt-4 space-y-2.5">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{rule.label}</p>
                    {rule.description && (
                      <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                        {rule.description}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-md bg-[#FF6B2C]/15 px-2 py-1 font-mono text-xs font-bold text-[#FF6B2C]">
                    +{rule.points}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </aside>
      </div>
    </PublicShell>
  );
}
