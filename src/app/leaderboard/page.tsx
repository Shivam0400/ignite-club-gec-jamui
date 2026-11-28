import type { Metadata } from "next";
import { Award, Medal, Trophy } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";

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
      <section className="border-b border-[#263548] bg-[#080B12] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
            Merit &amp; Contributions
          </span>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#F8FAFC] sm:text-5xl">
            Coding &amp; Contribution Leaderboard
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#A1AFC0]">
            Verified rankings calculated exclusively from recorded achievements, approved projects, event attendance, and authorized administrator awards.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-8">
          {rankings.length === 0 ? (
            <div className="ignite-card rounded-2xl p-12 text-center">
              <Trophy className="mx-auto h-10 w-10 text-[#FFB347]" />
              <h2 className="mt-3 font-heading text-xl font-semibold text-[#F8FAFC]">
                No Recorded Achievements Yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#A1AFC0]">
                IGNITE never displays fabricated rankings or scores. Points appear here automatically as members compete, ship approved projects, and earn verified awards.
              </p>
            </div>
          ) : (
            <div className="ignite-card overflow-hidden rounded-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#263548] bg-[#0D1420] font-mono text-xs text-[#A1AFC0]">
                    <tr>
                      <th className="px-5 py-3.5">Rank</th>
                      <th className="px-5 py-3.5">Member</th>
                      <th className="px-5 py-3.5">Badges</th>
                      <th className="px-5 py-3.5 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263548]">
                    {rankings.map((r, i) => (
                      <tr key={r.userId} className="hover:bg-[#192536]/40">
                        <td className="px-5 py-4 font-mono font-bold text-[#FFB347]">#{i + 1}</td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#F8FAFC]">{r.fullName}</p>
                          <p className="text-xs text-[#A1AFC0]">
                            {[r.department, r.academicYear].filter(Boolean).join(" • ") || "GEC Jamui"}
                          </p>
                        </td>
                        <td className="px-5 py-4">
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
                        <td className="px-5 py-4 text-right font-mono text-base font-bold text-[#FF6B2C]">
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
          <div className="ignite-card rounded-2xl p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#F8FAFC]">
              <Award className="h-5 w-5 text-[#FF6B2C]" /> Points System Rules
            </h2>
            <p className="mt-1 text-xs text-[#A1AFC0]">
              Configurable by Super Admin &amp; Club Administrators.
            </p>
            <div className="mt-5 space-y-3">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#263548] bg-[#080B12] p-3.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#F8FAFC]">{rule.label}</p>
                    {rule.description && (
                      <p className="mt-0.5 text-[11px] text-[#A1AFC0]">{rule.description}</p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-md bg-[#FF6B2C]/15 px-2 py-1 font-mono text-xs font-bold text-[#FF6B2C]">
                    +{rule.points}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </PublicShell>
  );
}
