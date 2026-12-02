import type { Metadata } from "next";
import { Github, Globe, Linkedin, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Reveal, SectionHeader, SpotlightCard } from "@/components/MotionPrimitives";
import { getCachedTeamData } from "@/lib/public-cache";
import { buildBreadcrumbJsonLd, buildPageMetadata, JsonLdScript } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Team",
  description:
    "Leadership, technical wings, faculty coordinator, and organizing teams of IGNITE Technical & Innovation Club at GEC Jamui.",
  path: "/team",
  keywords: [
    "IGNITE GEC Jamui team",
    "GEC Jamui student club leadership",
    "faculty coordinator IGNITE Jamui",
  ],
});

export default async function TeamPage() {
  const teams = await getCachedTeamData();

  const totalAssigned = teams.reduce((sum, t) => sum + t.members.length, 0);

  return (
    <PublicShell>
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Team", path: "/team" },
        ])}
      />
      <PageHeroBanner
        eyebrow="People & Wings"
        title="Club Leadership &"
        highlight="Teams"
        description="Structured wings powering IGNITE at Government Engineering College, Jamui. All member cards are verified and managed directly by club administrators."
        breadcrumbLabel="Team"
        rightSlot={
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-3 backdrop-blur-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/12 text-[#FF6B2C]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-[var(--text-primary)]">
                {totalAssigned} Verified Profiles
              </p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                {teams.length} Club Wings
              </p>
            </div>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {totalAssigned === 0 && (
          <SpotlightCard className="rounded-2xl p-8 text-center">
            <Users className="mx-auto h-10 w-10 text-[#FF6B2C]" />
            <h2 className="mt-3 font-heading text-xl font-semibold text-[var(--text-primary)]">
              Team Directory Ready for Verified Profiles
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
              To preserve authenticity, no fabricated student names or placeholder profiles are displayed. Authorized administrators can add official Faculty Coordinators, Club Leads, and Team Members from the Admin Team Manager.
            </p>
          </SpotlightCard>
        )}

        <div className="space-y-9">
          {teams.map((team, tIdx) => {
            const isFaculty = team.slug === "faculty-coordinator";
            return (
              <section key={team.id} className="space-y-4">
                <Reveal>
                  <SectionHeader
                    index={`0${tIdx + 1}`}
                    eyebrow={isFaculty ? "Mentorship & Advisory" : "Student Team Wing"}
                    title={isFaculty ? "Faculty Coordinators" : team.name}
                    description={team.description || undefined}
                    action={
                      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 font-mono text-xs text-[#FFB347]">
                        {team.members.length} {team.members.length === 1 ? "Member" : "Members"}
                      </span>
                    }
                  />
                </Reveal>

              {team.members.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 p-5 text-xs text-[var(--text-secondary)]">
                  No profiles assigned to {team.name} yet.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {team.members.map((m, idx) => {
                    const skills = safeJsonParse<string[]>(m.skills, []);
                    return (
                      <Reveal key={m.id} delay={idx * 0.03}>
                        <SpotlightCard className="group flex h-full flex-col justify-between rounded-2xl p-5 hover:-translate-y-1">
                          <div>
                            <div className="mx-auto h-24 w-24 rounded-full border border-[#FF6B2C]/45 bg-gradient-to-br from-[#FF6B2C]/25 to-transparent p-1 transition group-hover:border-[#FF6B2C]">
                              <div className="h-full w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                                {m.photoUrl ? (
                                  <img
                                    src={m.photoUrl}
                                    alt={m.name}
                                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center font-heading text-2xl font-bold text-[#FFB347]">
                                    {m.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="mt-3.5 text-center">
                              <h3 className="font-heading text-base font-bold text-[var(--text-primary)] sm:text-lg">
                                {m.name}
                              </h3>
                              <p className="mt-0.5 font-mono text-[11px] font-medium text-[#FF6B2C]">
                                {m.designation}
                              </p>
                              {(m.department || m.academicYear) && (
                                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                                  {[m.department, m.academicYear].filter(Boolean).join(" • ")}
                                </p>
                              )}
                            </div>
                            {m.bio && (
                              <p className="mt-2.5 text-center text-xs leading-relaxed text-[var(--text-secondary)]">
                                {m.bio}
                              </p>
                            )}
                            {skills.length > 0 && (
                              <div className="mt-3 flex flex-wrap justify-center gap-1">
                                {skills.slice(0, 4).map((s) => (
                                  <span
                                    key={s}
                                    className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          {(m.githubUrl || m.linkedinUrl || m.portfolioUrl) && (
                            <div className="mt-4 flex justify-center gap-3 border-t border-[var(--border-subtle)] pt-3">
                              {m.githubUrl && (
                                <a
                                  href={m.githubUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`${m.name} GitHub`}
                                  className="text-[var(--text-secondary)] transition hover:text-[#FF6B2C]"
                                >
                                  <Github className="h-4 w-4" />
                                </a>
                              )}
                              {m.linkedinUrl && (
                                <a
                                  href={m.linkedinUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`${m.name} LinkedIn`}
                                  className="text-[var(--text-secondary)] transition hover:text-[#FF6B2C]"
                                >
                                  <Linkedin className="h-4 w-4" />
                                </a>
                              )}
                              {m.portfolioUrl && (
                                <a
                                  href={m.portfolioUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`${m.name} Portfolio`}
                                  className="text-[#FFB347] transition hover:text-[#FF6B2C]"
                                >
                                  <Globe className="h-4 w-4" />
                                </a>
                              )}
                            </div>
                          )}
                        </SpotlightCard>
                      </Reveal>
                    );
                  })}
                </div>
              )}
            </section>
            );
          })}
        </div>
      </div>
    </PublicShell>
  );
}
