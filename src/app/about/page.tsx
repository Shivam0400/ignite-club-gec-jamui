import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Compass, ExternalLink, Eye, GraduationCap, HeartHandshake, Layers, Mail, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell, getSiteSettings } from "@/components/PublicShell";
import { BrandLogo } from "@/components/BrandLogo";
import { DEFAULT_ABOUT_CMS, type AboutCmsContent } from "@/lib/cms-defaults";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About IGNITE",
  description:
    "Learn about IGNITE Technical & Innovation Club at Government Engineering College, Jamui — our mission, vision, values, technical domains, and institution.",
};

export default async function AboutPage() {
  const [settings, aboutPage, facultyCoordinators] = await Promise.all([
    getSiteSettings(),
    prisma.pageContent.findUnique({ where: { slug: "about" } }),
    prisma.teamMember.findMany({
      where: { published: true, team: { slug: "faculty-coordinator" } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const parsed = aboutPage
    ? safeJsonParse<Partial<AboutCmsContent>>(aboutPage.publishedContent, {})
    : {};

  const cms: AboutCmsContent = {
    ...DEFAULT_ABOUT_CMS,
    ...parsed,
    collegeInfo: {
      ...DEFAULT_ABOUT_CMS.collegeInfo,
      ...(parsed.collegeInfo || {}),
    },
    principal: {
      ...DEFAULT_ABOUT_CMS.principal,
      ...(parsed.principal || {}),
    },
  };

  return (
    <PublicShell>
      {/* Header */}
      <section className="relative border-b border-[#263548] bg-[#080B12] py-16 sm:py-20">
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-3xl">
              <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
                About Our Community
              </span>
              <h1 className="mt-2 font-heading text-4xl font-bold text-[#F8FAFC] sm:text-5xl">
                {settings.clubName}
              </h1>
              <p className="mt-2 font-mono text-sm text-[#FFB347]">{settings.tagline}</p>
              <p className="mt-4 text-base leading-relaxed text-[#A1AFC0]">{cms.whoWeAre.body}</p>
            </div>
            <BrandLogo size={96} src={settings.logoUrl} className="orange-glow-ring" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
        {/* Our Story & Who We Are */}
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="ignite-card rounded-2xl p-7">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-2xl font-bold text-[#F8FAFC]">{cms.story.heading}</h2>
              {cms.story.isPlaceholder && (
                <span className="rounded-full border border-[#FFB347]/40 bg-[#FFB347]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#FFB347]">
                  CMS Editable
                </span>
              )}
            </div>
            <p className="mt-4 leading-relaxed text-[#A1AFC0]">{cms.story.body}</p>
          </div>

          <div className="ignite-card rounded-2xl p-7">
            <h2 className="font-heading text-2xl font-bold text-[#F8FAFC]">What We Do</h2>
            <p className="mt-4 leading-relaxed text-[#A1AFC0]">{cms.whatWeDo}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white"
              >
                Explore Events <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#263548] bg-[#192536] px-4 py-2 text-xs font-semibold text-[#F8FAFC]"
              >
                View Projects
              </Link>
            </div>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="grid gap-8 md:grid-cols-2">
          <div className="ignite-card rounded-2xl p-7">
            <Compass className="h-7 w-7 text-[#FF6B2C]" />
            <h2 className="mt-4 font-heading text-2xl font-bold text-[#F8FAFC]">{cms.mission.heading}</h2>
            <p className="mt-3 leading-relaxed text-[#A1AFC0]">{cms.mission.body}</p>
          </div>
          <div className="ignite-card rounded-2xl p-7">
            <Eye className="h-7 w-7 text-[#FFB347]" />
            <h2 className="mt-4 font-heading text-2xl font-bold text-[#F8FAFC]">{cms.vision.heading}</h2>
            <p className="mt-3 leading-relaxed text-[#A1AFC0]">{cms.vision.body}</p>
          </div>
        </div>

        {/* Our Values */}
        <section>
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-[#FF6B2C]" />
            <h2 className="font-heading text-2xl font-bold text-[#F8FAFC] sm:text-3xl">Our Values</h2>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cms.values.map((val) => (
              <div key={val.title} className="ignite-card rounded-2xl p-6">
                <h3 className="font-heading text-lg font-semibold text-[#F8FAFC]">{val.title}</h3>
                <p className="mt-2 text-sm text-[#A1AFC0]">{val.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Domains */}
        <section>
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#FF6B2C]" />
            <h2 className="font-heading text-2xl font-bold text-[#F8FAFC] sm:text-3xl">Our Domains</h2>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {cms.domains.map((dom) => (
              <div key={dom.name} className="ignite-card rounded-2xl p-6">
                <h3 className="font-heading text-lg font-semibold text-[#FFB347]">{dom.name}</h3>
                <p className="mt-2 text-sm text-[#A1AFC0]">{dom.focus}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Approach */}
        <section>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#FF6B2C]" />
            <h2 className="font-heading text-2xl font-bold text-[#F8FAFC] sm:text-3xl">Our Approach</h2>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cms.approach.map((step) => (
              <div key={step.step} className="ignite-card rounded-2xl p-6">
                <span className="font-mono text-2xl font-bold text-[#FF6B2C]">{step.step}</span>
                <h3 className="mt-3 font-heading text-lg font-semibold text-[#F8FAFC]">{step.title}</h3>
                <p className="mt-2 text-sm text-[#A1AFC0]">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About Our College & Principal Message */}
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
                Our Institution
              </span>
              <h2 className="mt-1 font-heading text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                About Our College
              </h2>
            </div>
            <span className="font-mono text-xs text-[#FFB347]">
              {cms.collegeInfo.location}
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* College Overview Card */}
            <div className="ignite-card flex flex-col justify-between rounded-2xl p-7 lg:col-span-6">
              <div>
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#263548] bg-white p-1.5 shadow-md">
                    <img
                      src={cms.collegeInfo.logoUrl || "/images/gec-jamui-logo.jpg"}
                      alt={`${cms.collegeInfo.name} Official Logo`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-[#FFB347]" />
                      <span className="font-mono text-[11px] text-[#FFB347] uppercase">
                        Government Institution
                      </span>
                    </div>
                    <h3 className="mt-1 font-heading text-xl font-bold text-[#F8FAFC]">
                      {cms.collegeInfo.name}
                    </h3>
                    <p className="font-mono text-xs text-[#A1AFC0]">{cms.collegeInfo.location}</p>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#A1AFC0]">
                  {cms.collegeInfo.description}
                </p>

                <div className="mt-5 space-y-2 rounded-xl border border-[#263548] bg-[#080B12]/70 p-4 text-xs text-[#A1AFC0]">
                  <p className="flex items-start gap-2">
                    <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B2C]" />
                    <span>{cms.collegeInfo.affiliation}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                    <span>{cms.collegeInfo.aicteId} &bull; {cms.collegeInfo.established}</span>
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {cms.collegeInfo.websiteUrl && (
                  <a
                    href={cms.collegeInfo.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF6B2C]/50"
                  >
                    Official College Website <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <Link
                  href="/join"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Join IGNITE at GEC Jamui <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Principal's Message Card */}
            <div className="ignite-card flex flex-col justify-between rounded-2xl p-7 lg:col-span-6">
              <div>
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-[#FF6B2C]/45 bg-[#192536]">
                    <img
                      src={cms.principal.photoUrl || "/images/principal-dr-bhupal-kumar.jpg"}
                      alt={cms.principal.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <span className="rounded-full border border-[#FF6B2C]/35 bg-[#FF6B2C]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#FFB347] uppercase">
                      Principal&apos;s Message
                    </span>
                    <h3 className="mt-2 font-heading text-xl font-bold text-[#F8FAFC]">
                      {cms.principal.name}
                    </h3>
                    <p className="font-mono text-xs text-[#FF6B2C]">{cms.principal.designation}</p>
                    <p className="mt-0.5 text-xs text-[#A1AFC0]">{cms.principal.qualifications}</p>
                  </div>
                </div>

                <blockquote className="mt-5 border-l-2 border-[#FF6B2C]/60 pl-4 text-sm leading-relaxed text-[#A1AFC0]">
                  {cms.principal.message}
                </blockquote>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#263548] pt-4 text-xs text-[#A1AFC0]">
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#FFB347]" />
                  <a href={`mailto:${cms.principal.email}`} className="hover:text-white">
                    {cms.principal.email}
                  </a>
                </span>
                <span className="font-mono text-[11px] text-[#F8FAFC]/80">GEC Jamui</span>
              </div>
            </div>
          </div>
        </section>

        {/* Faculty Coordinators */}
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
                Mentorship &amp; Advisory
              </span>
              <h2 className="mt-1 flex items-center gap-2 font-heading text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                <UserCheck className="h-6 w-6 text-[#FF6B2C]" /> Guidance From Our Faculty Coordinators
              </h2>
            </div>
            <Link href="/team" className="font-mono text-xs text-[#FFB347] hover:underline">
              View Full Team Directory &rarr;
            </Link>
          </div>

          {facultyCoordinators.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {facultyCoordinators.map((fc) => (
                <div
                  key={fc.id}
                  className="ignite-card flex flex-col items-center rounded-2xl p-6 text-center transition hover:-translate-y-1"
                >
                  <div className="h-28 w-28 overflow-hidden rounded-full border-2 border-[#FF6B2C]/50 bg-[#192536] shadow-lg">
                    {fc.photoUrl ? (
                      <img
                        src={fc.photoUrl}
                        alt={fc.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-heading text-2xl font-bold text-[#FFB347]">
                        {fc.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-semibold text-[#F8FAFC]">
                    {fc.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#FF6B2C]">{fc.designation}</p>
                  {fc.department && (
                    <p className="mt-0.5 text-xs text-[#A1AFC0]">Department of {fc.department}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="ignite-card rounded-2xl p-7">
              <p className="font-heading text-lg font-semibold text-[#F8FAFC]">
                {cms.facultyCoordinator.name}
              </p>
              <p className="font-mono text-xs text-[#FFB347]">{cms.facultyCoordinator.designation}</p>
              <p className="text-xs text-[#A1AFC0]">{cms.facultyCoordinator.department}</p>
              <p className="mt-4 text-sm leading-relaxed text-[#A1AFC0]">
                {cms.facultyCoordinator.message}
              </p>
            </div>
          )}
        </section>
      </div>
    </PublicShell>
  );
}
