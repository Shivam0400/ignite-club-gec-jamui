import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Compass,
  ExternalLink,
  Eye,
  GraduationCap,
  HeartHandshake,
  Layers,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { PublicShell, getSiteSettings } from "@/components/PublicShell";
import { BrandLogo } from "@/components/BrandLogo";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { Reveal, SectionHeader, SpotlightCard } from "@/components/MotionPrimitives";
import { DEFAULT_ABOUT_CMS, type AboutCmsContent } from "@/lib/cms-defaults";
import { getCachedAboutData } from "@/lib/public-cache";
import { buildBreadcrumbJsonLd, buildPageMetadata, JsonLdScript } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "About IGNITE",
  description:
    "Learn about IGNITE Technical & Innovation Club at Government Engineering College, Jamui — our mission, vision, values, technical domains, and institution.",
  path: "/about",
  keywords: [
    "About IGNITE GEC Jamui",
    "GEC Jamui coding club",
    "Government Engineering College Jamui Bihar",
  ],
});

export default async function AboutPage() {
  const [settings, { aboutPage, facultyCoordinators }] = await Promise.all([
    getSiteSettings(),
    getCachedAboutData(),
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
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About IGNITE", path: "/about" },
        ])}
      />
      <PageHeroBanner
        eyebrow="About Our Community"
        title={settings.clubName}
        description={cms.whoWeAre.body}
        breadcrumbLabel="About"
        rightSlot={
          <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-3 backdrop-blur-md">
            <div className="orange-glow-ring rounded-full p-0.5">
              <BrandLogo size={64} src={settings.logoUrl} priority className="border border-[#FF6B2C]/70" />
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-widest text-[#FF6B2C] uppercase">
                Official Motto
              </p>
              <p className="mt-0.5 font-mono text-xs font-semibold text-[#FFB347]">
                {settings.tagline}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                {settings.collegeName}
              </p>
            </div>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Our Story & What We Do */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal>
            <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-widest text-[#FF6B2C] uppercase">
                    01 / Heritage
                  </span>
                  {cms.story.isPlaceholder && (
                    <span className="rounded-full border border-[#FFB347]/40 bg-[#FFB347]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#FFB347]">
                      CMS Editable
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-heading text-2xl font-bold text-[var(--text-primary)]">
                  {cms.story.heading}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {cms.story.body}
                </p>
              </div>
              <div className="mt-5 border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px] text-[var(--text-secondary)]">
                {cms.collegeInfo.name} &bull; {cms.collegeInfo.location}
              </div>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={0.06}>
            <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl p-6">
              <div>
                <span className="font-mono text-[11px] font-semibold tracking-widest text-[#FF6B2C] uppercase">
                  02 / Operations
                </span>
                <h2 className="mt-2 font-heading text-2xl font-bold text-[var(--text-primary)]">
                  What We Do
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {cms.whatWeDo}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[var(--border-subtle)] pt-4">
                <Link href="/events" className="btn-ignite-primary px-4 py-2 text-xs">
                  Explore Events <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/projects" className="btn-ignite-secondary px-4 py-2 text-xs">
                  View Projects
                </Link>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>

        {/* Mission & Vision */}
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <SpotlightCard className="h-full rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/12 text-[#FF6B2C]">
                  <Compass className="h-5 w-5" />
                </div>
                <h2 className="font-heading text-2xl font-bold text-[var(--text-primary)]">
                  {cms.mission.heading}
                </h2>
              </div>
              <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {cms.mission.body}
              </p>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={0.06}>
            <SpotlightCard className="h-full rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFB347]/35 bg-[#FFB347]/12 text-[#FFB347]">
                  <Eye className="h-5 w-5" />
                </div>
                <h2 className="font-heading text-2xl font-bold text-[var(--text-primary)]">
                  {cms.vision.heading}
                </h2>
              </div>
              <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {cms.vision.body}
              </p>
            </SpotlightCard>
          </Reveal>
        </div>

        {/* Our Values */}
        <section className="space-y-5">
          <Reveal>
            <SectionHeader
              index="03"
              eyebrow="Core Principles"
              title="Our"
              highlight="Values"
              action={
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#FF6B2C]">
                  <HeartHandshake className="h-4 w-4" /> Engineering Culture
                </span>
              }
            />
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cms.values.map((val, idx) => (
              <Reveal key={val.title} delay={idx * 0.05}>
                <SpotlightCard className="h-full rounded-2xl p-5">
                  <span className="font-mono text-[10px] font-semibold text-[#FF6B2C]">
                    VAL-0{idx + 1}
                  </span>
                  <h3 className="mt-2 font-heading text-lg font-bold text-[var(--text-primary)]">
                    {val.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    {val.description}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Our Domains & Our Approach Side-by-Side / Stacked */}
        <section className="space-y-5">
          <Reveal>
            <SectionHeader
              index="04"
              eyebrow="Specializations"
              title="Our"
              highlight="Domains"
              action={
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#FFB347]">
                  <Layers className="h-4 w-4" /> Focus Wings
                </span>
              }
            />
          </Reveal>
          <div className="grid gap-4 md:grid-cols-2">
            {cms.domains.map((dom, idx) => (
              <Reveal key={dom.name} delay={idx * 0.05}>
                <SpotlightCard className="flex h-full items-start gap-4 rounded-2xl p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/10 font-mono text-xs font-bold text-[#FF6B2C]">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#FFB347]">{dom.name}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{dom.focus}</p>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Our Approach */}
        <section className="space-y-5">
          <Reveal>
            <SectionHeader
              index="05"
              eyebrow="Execution Pipeline"
              title="Our"
              highlight="Approach"
              action={
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#FF6B2C]">
                  <Sparkles className="h-4 w-4" /> Learn -&gt; Ship
                </span>
              }
            />
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cms.approach.map((step, idx) => (
              <Reveal key={step.step} delay={idx * 0.05}>
                <SpotlightCard className="h-full rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xl font-bold text-[#FF6B2C]">{step.step}</span>
                    <span className="h-px flex-1 mx-3 bg-[var(--border-subtle)]" />
                  </div>
                  <h3 className="mt-3 font-heading text-lg font-bold text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    {step.description}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* About Our College & Principal Message */}
        <section className="space-y-5">
          <Reveal>
            <SectionHeader
              index="06"
              eyebrow="Our Institution"
              title="About Our"
              highlight="College"
              action={
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 font-mono text-xs text-[#FFB347]">
                  {cms.collegeInfo.location}
                </span>
              }
            />
          </Reveal>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* College Overview Card */}
            <Reveal className="lg:col-span-6">
              <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white p-1.5 shadow-md">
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
                      <h3 className="mt-1 font-heading text-xl font-bold text-[var(--text-primary)]">
                        {cms.collegeInfo.name}
                      </h3>
                      <p className="font-mono text-xs text-[var(--text-secondary)]">
                        {cms.collegeInfo.location}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {cms.collegeInfo.description}
                  </p>

                  <div className="mt-4 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-4 text-xs text-[var(--text-secondary)]">
                    <p className="flex items-start gap-2">
                      <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B2C]" />
                      <span>{cms.collegeInfo.affiliation}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                      <span>
                        {cms.collegeInfo.aicteId} &bull; {cms.collegeInfo.established}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-4">
                  {cms.collegeInfo.websiteUrl && (
                    <a
                      href={cms.collegeInfo.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-ignite-secondary px-4 py-2 text-xs"
                    >
                      Official College Website <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <Link href="/join" className="btn-ignite-primary px-5 py-2 text-xs">
                    Join IGNITE at GEC Jamui <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </SpotlightCard>
            </Reveal>

            {/* Principal's Message Card */}
            <Reveal delay={0.06} className="lg:col-span-6">
              <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-[#FF6B2C]/55 bg-[var(--bg-elevated)] shadow-lg">
                      <img
                        src={cms.principal.photoUrl || "/images/principal-dr-bhupal-kumar.jpg"}
                        alt={cms.principal.name}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <span className="rounded-full border border-[#FF6B2C]/35 bg-[#FF6B2C]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#FFB347] uppercase">
                        Principal&apos;s Message
                      </span>
                      <h3 className="mt-2 font-heading text-xl font-bold text-[var(--text-primary)]">
                        {cms.principal.name}
                      </h3>
                      <p className="font-mono text-xs font-medium text-[#FF6B2C]">
                        {cms.principal.designation}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {cms.principal.qualifications}
                      </p>
                    </div>
                  </div>

                  <blockquote className="mt-4 rounded-xl border-l-2 border-[#FF6B2C]/70 bg-[var(--bg-primary)]/50 py-3 pr-3 pl-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {cms.principal.message}
                  </blockquote>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#FFB347]" />
                    <a
                      href={`mailto:${cms.principal.email}`}
                      className="font-medium hover:text-[#FF6B2C]"
                    >
                      {cms.principal.email}
                    </a>
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                    GEC Jamui
                  </span>
                </div>
              </SpotlightCard>
            </Reveal>
          </div>
        </section>

        {/* Faculty Coordinators */}
        <section className="space-y-5">
          <Reveal>
            <SectionHeader
              index="07"
              eyebrow="Mentorship & Advisory"
              title="Guidance From Our"
              highlight="Faculty Coordinators"
              action={
                <Link
                  href="/team"
                  className="btn-ignite-secondary group px-4 py-2 font-mono text-xs"
                >
                  <UserCheck className="h-3.5 w-3.5 text-[#FF6B2C]" />
                  View Full Team Directory
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF6B2C] transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>

          {facultyCoordinators.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {facultyCoordinators.map((fc, idx) => (
                <Reveal key={fc.id} delay={idx * 0.04}>
                  <SpotlightCard className="group flex h-full flex-col items-center rounded-2xl p-5 text-center hover:-translate-y-1">
                    <div className="h-26 w-26 rounded-full border border-[#FF6B2C]/45 bg-gradient-to-br from-[#FF6B2C]/25 to-transparent p-1 transition group-hover:border-[#FF6B2C]">
                      <div className="h-full w-full overflow-hidden rounded-full bg-[var(--bg-elevated)] shadow-lg">
                        {fc.photoUrl ? (
                          <img
                            src={fc.photoUrl}
                            alt={fc.name}
                            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-heading text-2xl font-bold text-[#FFB347]">
                            {fc.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                    </div>
                    <h3 className="mt-3.5 font-heading text-base font-bold text-[var(--text-primary)] sm:text-lg">
                      {fc.name}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] font-medium text-[#FF6B2C]">
                      {fc.designation}
                    </p>
                    {fc.department && (
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        Department of {fc.department}
                      </p>
                    )}
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          ) : (
            <SpotlightCard className="rounded-2xl p-6">
              <p className="font-heading text-lg font-semibold text-[var(--text-primary)]">
                {cms.facultyCoordinator.name}
              </p>
              <p className="font-mono text-xs text-[#FFB347]">
                {cms.facultyCoordinator.designation}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {cms.facultyCoordinator.department}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {cms.facultyCoordinator.message}
              </p>
            </SpotlightCard>
          )}
        </section>
      </div>
    </PublicShell>
  );
}
