import type { Metadata } from "next";
import { Github, Globe, Linkedin, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Team",
  description:
    "Leadership, technical wings, faculty coordinator, and organizing teams of IGNITE Technical & Innovation Club at GEC Jamui.",
};

export default async function TeamPage() {
  const teams = await prisma.team.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      members: {
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  const totalAssigned = teams.reduce((sum, t) => sum + t.members.length, 0);

  return (
    <PublicShell>
      <section className="border-b border-[#263548] bg-[#080B12] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
            People &amp; Wings
          </span>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#F8FAFC] sm:text-5xl">
            Club Leadership &amp; Teams
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#A1AFC0]">
            Structured wings powering IGNITE at Government Engineering College, Jamui. All member cards are verified and managed directly by club administrators.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {totalAssigned === 0 && (
          <div className="ignite-card rounded-2xl p-8 text-center">
            <Users className="mx-auto h-10 w-10 text-[#FF6B2C]" />
            <h2 className="mt-3 font-heading text-xl font-semibold text-[#F8FAFC]">
              Team Directory Ready for Verified Profiles
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#A1AFC0]">
              To preserve authenticity, no fabricated student names or placeholder profiles are displayed. Authorized administrators can add official Faculty Coordinators, Club Leads, and Team Members from the Admin Team Manager.
            </p>
          </div>
        )}

        <div className="space-y-10">
          {teams.map((team) => (
            <section key={team.id} className="space-y-5">
              <div className="flex flex-col justify-between gap-2 border-b border-[#263548] pb-3 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-[#F8FAFC]">{team.name}</h2>
                  {team.description && (
                    <p className="text-sm text-[#A1AFC0]">{team.description}</p>
                  )}
                </div>
                <span className="font-mono text-xs text-[#FFB347]">
                  {team.members.length} {team.members.length === 1 ? "Member" : "Members"}
                </span>
              </div>

              {team.members.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#263548] bg-[#0D1420]/50 p-6 text-xs text-[#A1AFC0]">
                  No profiles assigned to {team.name} yet.
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {team.members.map((m) => {
                    const skills = safeJsonParse<string[]>(m.skills, []);
                    return (
                      <div key={m.id} className="ignite-card flex flex-col justify-between rounded-2xl p-6">
                        <div>
                          <div className="mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#FF6B2C]/45 bg-[#192536]">
                            {m.photoUrl ? (
                              <img src={m.photoUrl} alt={m.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center font-heading text-2xl font-bold text-[#FFB347]">
                                {m.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="mt-4 text-center">
                            <h3 className="font-heading text-lg font-semibold text-[#F8FAFC]">
                              {m.name}
                            </h3>
                            <p className="font-mono text-xs text-[#FF6B2C]">{m.designation}</p>
                            {(m.department || m.academicYear) && (
                              <p className="mt-1 text-xs text-[#A1AFC0]">
                                {[m.department, m.academicYear].filter(Boolean).join(" • ")}
                              </p>
                            )}
                          </div>
                          {m.bio && (
                            <p className="mt-3 text-center text-xs leading-relaxed text-[#A1AFC0]">
                              {m.bio}
                            </p>
                          )}
                          {skills.length > 0 && (
                            <div className="mt-3 flex flex-wrap justify-center gap-1">
                              {skills.slice(0, 4).map((s) => (
                                <span
                                  key={s}
                                  className="rounded-md bg-[#192536] px-2 py-0.5 font-mono text-[10px] text-[#A1AFC0]"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="mt-5 flex justify-center gap-3 border-t border-[#263548] pt-4">
                          {m.githubUrl && (
                            <a href={m.githubUrl} target="_blank" rel="noreferrer" className="text-[#A1AFC0] hover:text-white">
                              <Github className="h-4 w-4" />
                            </a>
                          )}
                          {m.linkedinUrl && (
                            <a href={m.linkedinUrl} target="_blank" rel="noreferrer" className="text-[#A1AFC0] hover:text-white">
                              <Linkedin className="h-4 w-4" />
                            </a>
                          )}
                          {m.portfolioUrl && (
                            <a href={m.portfolioUrl} target="_blank" rel="noreferrer" className="text-[#FFB347] hover:text-[#FF6B2C]">
                              <Globe className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
