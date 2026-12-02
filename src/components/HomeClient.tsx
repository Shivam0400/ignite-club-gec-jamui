"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Code2,
  Cpu,
  ExternalLink,
  Flame,
  Github,
  Globe,
  BarChart3,
  Shield,
  Smartphone,
  Terminal,
  Wrench,
  BookOpen,
  Users,
  Sparkles,
  MapPin,
  Linkedin,
  Clock,
  Layers,
  GraduationCap,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { InnovationCore } from "@/components/InnovationCore";
import {
  AnimatedCounter,
  CyberHeadingDecor,
  Reveal,
  SectionHeader,
  SpotlightCard,
} from "@/components/MotionPrimitives";
import type { HomeCmsContent } from "@/lib/cms-defaults";
import { cn, formatDate, safeJsonParse } from "@/lib/utils";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Terminal,
  Globe,
  Cpu,
  BarChart3,
  Smartphone,
  Shield,
  Flame,
  Wrench,
};

const VIBRANT_THEMES = [
  {
    topBar: "from-[#06B6D4] via-[#22D3EE] to-transparent",
    iconBox:
      "border-[#06B6D4]/45 bg-gradient-to-br from-[#06B6D4]/25 to-[#06B6D4]/5 text-[#22D3EE] group-hover:from-[#06B6D4] group-hover:to-[#0284C7] group-hover:text-white",
    pill: "text-[#22D3EE] border-[#06B6D4]/35 bg-[#06B6D4]/10",
    dot: "bg-[#22D3EE]",
  },
  {
    topBar: "from-[#8B5CF6] via-[#A855F7] to-transparent",
    iconBox:
      "border-[#8B5CF6]/45 bg-gradient-to-br from-[#8B5CF6]/25 to-[#8B5CF6]/5 text-[#A855F7] group-hover:from-[#8B5CF6] group-hover:to-[#6D28D9] group-hover:text-white",
    pill: "text-[#A855F7] border-[#8B5CF6]/35 bg-[#8B5CF6]/10",
    dot: "bg-[#A855F7]",
  },
  {
    topBar: "from-[#EC4899] via-[#F472B6] to-transparent",
    iconBox:
      "border-[#EC4899]/45 bg-gradient-to-br from-[#EC4899]/25 to-[#EC4899]/5 text-[#F472B6] group-hover:from-[#EC4899] group-hover:to-[#BE185D] group-hover:text-white",
    pill: "text-[#F472B6] border-[#EC4899]/35 bg-[#EC4899]/10",
    dot: "bg-[#F472B6]",
  },
  {
    topBar: "from-[#10B981] via-[#34D399] to-transparent",
    iconBox:
      "border-[#10B981]/45 bg-gradient-to-br from-[#10B981]/25 to-[#10B981]/5 text-[#34D399] group-hover:from-[#10B981] group-hover:to-[#047857] group-hover:text-white",
    pill: "text-[#34D399] border-[#10B981]/35 bg-[#10B981]/10",
    dot: "bg-[#34D399]",
  },
] as const;

interface HomeClientProps {
  cms: HomeCmsContent;
  logoUrl: string;
  liveCounts: {
    activeMembers: number;
    eventsConducted: number;
    projectsBuilt: number;
    workshopsOrganized: number;
  };
  featuredEvents: Array<{
    id: string;
    title: string;
    slug: string;
    summary: string;
    startDate: string;
    venue: string;
    status: string;
    registrationOpen: boolean;
    bannerUrl: string | null;
    category: { name: string; color: string };
  }>;
  featuredProjects: Array<{
    id: string;
    title: string;
    slug: string;
    shortDescription: string;
    category: string;
    thumbnailUrl: string | null;
    techStack: string;
    contributors: string;
    githubUrl: string | null;
    liveDemoUrl: string | null;
    author: { profile: { fullName: string } | null };
  }>;
  learningResources: Array<{
    id: string;
    title: string;
    slug: string;
    description: string;
    difficulty: string;
    resourceType: string;
    estimatedTime: string | null;
    category: { name: string };
  }>;
  facultyCoordinators: Array<{
    id: string;
    name: string;
    designation: string;
    department: string | null;
    photoUrl: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
  }>;
  teamPreview: Array<{
    id: string;
    name: string;
    designation: string;
    department: string | null;
    photoUrl: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
  }>;
}

function DifficultyBars({ level }: { level: string }) {
  const filled = level === "ADVANCED" ? 3 : level === "INTERMEDIATE" ? 2 : 1;
  return (
    <span className="inline-flex items-center gap-0.5" title={`Difficulty: ${level}`}>
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={cn(
            "h-2 w-1 rounded-xs",
            step <= filled
              ? "bg-gradient-to-t from-[#06B6D4] to-[#A855F7]"
              : "bg-[var(--border-subtle)]"
          )}
        />
      ))}
    </span>
  );
}

export function HomeClient({
  cms,
  logoUrl,
  liveCounts,
  featuredEvents,
  featuredProjects,
  learningResources,
  facultyCoordinators,
  teamPreview,
}: HomeClientProps) {
  const prefersReduced = useReducedMotion();
  const taglineWords = cms.hero.tagline.split(" ");

  const resolvedStats = cms.stats.items.map((item) => {
    if (!cms.stats.useLiveDatabaseCounts) {
      return { ...item, displayValue: item.sampleValue };
    }
    const mapVal: Record<string, number> = {
      activeMembers: liveCounts.activeMembers,
      eventsConducted: liveCounts.eventsConducted,
      projectsBuilt: liveCounts.projectsBuilt,
      workshopsOrganized: liveCounts.workshopsOrganized,
    };
    return {
      ...item,
      displayValue: mapVal[item.key] ?? item.sampleValue,
      isSample: false,
    };
  });

  return (
    <div className="relative overflow-hidden">
      {/* ============================================================
          A. HERO SECTION — SPLIT BENTO ARCHITECTURE
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)]/70 bg-transparent">
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Brand Identity + Editorial Copy */}
            <div className="text-center lg:col-span-7 lg:text-left">
              {/* Integrated Identity Pill with Logo */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0.9, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="inline-flex items-center gap-3 rounded-full border border-[#22D3EE]/45 bg-[var(--bg-card)]/90 py-1.5 pr-4 pl-2 shadow-lg shadow-[#06B6D4]/10"
              >
                {cms.hero.showLogo ? (
                  <BrandLogo size={28} src={logoUrl} priority className="border-[#22D3EE]/80" />
                ) : (
                  <Sparkles className="ml-1.5 h-3.5 w-3.5 text-[#22D3EE]" />
                )}
                <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#22D3EE] uppercase">
                  {cms.hero.upperLabel}
                </span>
              </motion.div>

              {/* Dramatic Display Headline */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0.9, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-5"
              >
                <CyberHeadingDecor>
                  <h1 className="cyber-heading-glow font-display text-3xl leading-[1.08] font-extrabold tracking-wider text-[var(--text-primary)] sm:text-5xl xl:text-[54px]">
                    <span className="block">{cms.hero.titleLine1}</span>
                    <span className="text-gradient-ignite mt-1.5 block">
                      {cms.hero.titleLine2}
                    </span>
                  </h1>
                </CyberHeadingDecor>
              </motion.div>

              {/* Staggered Mono Tagline Reveal */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 font-mono text-sm font-medium tracking-wide text-[#A855F7] sm:text-base lg:justify-start">
                <span className="text-[#22D3EE]">//</span>
                {taglineWords.map((word, idx) => (
                  <motion.span
                    key={`${word}-${idx}`}
                    initial={prefersReduced ? false : { opacity: 0.8, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, delay: idx * 0.025 }}
                  >
                    {word}
                  </motion.span>
                ))}
              </div>

              {/* Supporting Text */}
              <motion.p
                initial={prefersReduced ? false : { opacity: 0.85, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.04 }}
                className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg lg:mx-0"
              >
                {cms.hero.supportingText}
              </motion.p>

              {/* Institution Line */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0.85 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.06 }}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#8B5CF6]/35 bg-[var(--bg-card)]/85 px-3 py-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[var(--text-primary)] uppercase"
              >
                <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" />
                {cms.hero.collegeLabel}
              </motion.div>

              {/* Dual Action Buttons */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0.9, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.08 }}
                className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
              >
                <Link
                  href={cms.hero.primaryCtaUrl}
                  className="btn-ignite-primary group min-w-[205px] px-7 py-3.5 text-xs tracking-wider uppercase sm:text-sm"
                >
                  {cms.hero.primaryCtaLabel}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href={cms.hero.secondaryCtaUrl}
                  className="btn-ignite-secondary min-w-[205px] px-7 py-3.5 text-xs tracking-wider uppercase sm:text-sm"
                >
                  {cms.hero.secondaryCtaLabel}
                </Link>
              </motion.div>
            </div>

            {/* Right Column: IGNITE Innovation Core & Interactive CLI */}
            <div className="lg:col-span-5">
              <InnovationCore logoUrl={logoUrl} liveCounts={liveCounts} />
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          B. STATISTICS — VIBRANT TELEMETRY DECK
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)]/70 bg-[var(--bg-secondary)]/55 py-8">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {resolvedStats.map((stat, i) => {
              const vt = VIBRANT_THEMES[i % VIBRANT_THEMES.length];
              return (
                <Reveal key={stat.key} delay={i * 0.05} y={10}>
                  <SpotlightCard className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 hover:-translate-y-0.5">
                    <div
                      aria-hidden="true"
                      className={cn("absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r", vt.topBar)}
                    />
                    <div className="flex items-center justify-between">
                      <span className={cn("rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest uppercase", vt.pill)}>
                        METRIC // 0{i + 1}
                      </span>
                      {stat.isSample && (
                        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-0.5 font-mono text-[9px] text-[var(--text-secondary)]">
                          Sample
                        </span>
                      )}
                    </div>
                    <div className="mt-3 font-heading text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                      <AnimatedCounter value={stat.displayValue} suffix={stat.suffix} />
                    </div>
                    <p className="mt-1 text-xs font-medium text-[var(--text-secondary)] sm:text-sm">
                      {stat.label}
                    </p>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          C. ABOUT IGNITE — ASYMMETRIC EDITORIAL + VIBRANT PILLARS MATRIX
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)]/70 bg-transparent py-12 sm:py-16">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            <Reveal className="lg:col-span-5">
              <div className="border-l-2 border-[#22D3EE] pl-4">
                <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#22D3EE] uppercase">
                  01 / About IGNITE
                </span>
                <div className="mt-2.5">
                  <CyberHeadingDecor>
                    <h2 className="cyber-heading-glow font-display text-2xl leading-tight font-extrabold tracking-wider text-[var(--text-primary)] sm:text-3xl">
                      {cms.intro.heading}
                    </h2>
                  </CyberHeadingDecor>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {cms.intro.summary}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={cms.intro.ctaUrl}
                  className="btn-ignite-primary group px-5 py-2.5 text-xs tracking-wider uppercase"
                >
                  {cms.intro.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/team"
                  className="btn-ignite-secondary px-5 py-2.5 text-xs tracking-wider uppercase"
                >
                  Leadership Directory
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {cms.intro.pillars.map((pillar, idx) => {
                const vt = VIBRANT_THEMES[idx % VIBRANT_THEMES.length];
                return (
                  <Reveal key={pillar.title} delay={idx * 0.06}>
                    <SpotlightCard className="group h-full overflow-hidden rounded-2xl p-5 hover:-translate-y-0.5">
                      <div
                        aria-hidden="true"
                        className={cn("absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r", vt.topBar)}
                      />
                      <div className="flex items-center justify-between">
                        <span className={cn("rounded border px-2 py-0.5 font-mono text-[10px] font-semibold", vt.pill)}>
                          0{idx + 1} / PILLAR
                        </span>
                        <span className={cn("h-2 w-2 rounded-full opacity-80 transition-transform group-hover:scale-150", vt.dot)} />
                      </div>
                      <h3 className="mt-3 font-heading text-lg font-bold text-[var(--text-primary)]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {pillar.description}
                      </p>
                    </SpotlightCard>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          D. TECHNICAL DOMAINS — 4x2 VIBRANT WING MATRIX
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)]/70 bg-[var(--bg-secondary)]/55 py-12 sm:py-16">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeader
              index="02"
              eyebrow="Technical Domains"
              title="What We Build &"
              highlight="Practice"
              description="Focused engineering wings led by students, supported by structured tracks and hands-on sprints."
            />
          </Reveal>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cms.domains.map((domain, idx) => {
              const Icon = ICON_MAP[domain.icon] || Code2;
              const vt = VIBRANT_THEMES[idx % VIBRANT_THEMES.length];
              return (
                <Reveal key={domain.title} delay={idx * 0.035}>
                  <SpotlightCard className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 hover:-translate-y-1">
                    <div
                      aria-hidden="true"
                      className={cn("absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r", vt.topBar)}
                    />
                    <div>
                      <div className="flex items-center justify-between">
                        <div
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-xl border transition duration-300 group-hover:scale-105",
                            vt.iconBox
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                          DOM-0{idx + 1}
                        </span>
                      </div>
                      <h3 className="mt-4 font-heading text-base font-bold text-[var(--text-primary)] sm:text-lg">
                        {domain.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {domain.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)]/70 pt-3">
                      <span className={cn("rounded border px-2 py-0.5 font-mono text-[10px] font-medium", vt.pill)}>
                        {domain.tag}
                      </span>
                      <span className={cn("h-1.5 w-1.5 rounded-full transition-transform group-hover:scale-150", vt.dot)} />
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          E. FEATURED EVENTS — HACKATHON PLATFORM CARDS
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)]/70 bg-transparent py-12 sm:py-16">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeader
              index="03"
              eyebrow="Calendar & Competitions"
              title="Featured"
              highlight="Events"
              action={
                <Link
                  href="/events"
                  className="btn-ignite-secondary group px-4 py-2 text-xs font-semibold"
                >
                  View All Events
                  <ArrowRight className="h-3.5 w-3.5 text-[#22D3EE] transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>

          {featuredEvents.length === 0 ? (
            <div className="ignite-card mt-7 rounded-2xl p-8 text-center">
              <Calendar className="mx-auto h-9 w-9 text-[#22D3EE]" />
              <p className="mt-2.5 font-heading text-lg font-semibold text-[var(--text-primary)]">
                Upcoming events are being scheduled
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Check back soon or subscribe through the member portal.
              </p>
            </div>
          ) : (
            <div
              className={cn(
                "mt-7 grid gap-5",
                featuredEvents.length === 1
                  ? "grid-cols-1"
                  : featuredEvents.length === 2
                  ? "md:grid-cols-2"
                  : "md:grid-cols-2 lg:grid-cols-3"
              )}
            >
              {featuredEvents.map((ev, idx) => (
                <Reveal key={ev.id} delay={idx * 0.06}>
                  <SpotlightCard className="group flex h-full flex-col overflow-hidden rounded-2xl hover:-translate-y-1">
                    <div className="dark-surface relative h-40 overflow-hidden bg-gradient-to-br from-[#172347] via-[#0F1734] to-[#050814] p-4">
                      <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35" />
                      {ev.bannerUrl && (
                        <img
                          src={ev.bannerUrl}
                          alt={ev.title}
                          className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-105"
                        />
                      )}
                      <div className="relative flex items-center justify-between gap-2">
                        <span className="keep-white rounded-full border border-[#22D3EE]/50 bg-[#050814]/85 px-3 py-1 font-mono text-[10px] font-semibold text-[#22D3EE] backdrop-blur-md">
                          {ev.category.name}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold backdrop-blur-md",
                            ev.registrationOpen
                              ? "border border-[#22C55E]/40 bg-[#050814]/85 text-[#22C55E]"
                              : "border border-[#253559] bg-[#050814]/85 text-[#CBD5E1]"
                          )}
                        >
                          {ev.registrationOpen && (
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-75" />
                              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                            </span>
                          )}
                          {ev.registrationOpen ? "Registration Open" : ev.status}
                        </span>
                      </div>
                      <div className="relative mt-10">
                        <span className="keep-white inline-flex items-center gap-1.5 rounded-md border border-[#8B5CF6]/35 bg-[#050814]/85 px-2.5 py-1 font-mono text-[11px] text-[#E2E8F0] backdrop-blur-md">
                          <Calendar className="h-3 w-3 text-[#22D3EE]" />
                          {formatDate(ev.startDate, true)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h3 className="font-heading text-lg font-bold text-[var(--text-primary)] transition group-hover:text-[#22D3EE] sm:text-xl">
                          {ev.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                          {ev.summary}
                        </p>
                        <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A855F7]" />
                          <span className="truncate">{ev.venue}</span>
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2.5 border-t border-[var(--border-subtle)] pt-3.5">
                        <Link
                          href={`/events/${ev.slug}`}
                          className="btn-ignite-secondary flex-1 px-3 py-2 text-xs"
                        >
                          View Details
                        </Link>
                        {ev.registrationOpen && (
                          <Link
                            href={`/events/${ev.slug}#register`}
                            className="btn-ignite-primary flex-1 px-3 py-2 text-xs"
                          >
                            Register Now
                          </Link>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          F. PROJECT SHOWCASE — ADAPTIVE DEVELOPER PORTFOLIO
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)]/70 bg-[var(--bg-secondary)]/55 py-12 sm:py-16">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeader
              index="04"
              eyebrow="Student Engineering"
              title="Featured"
              highlight="Projects"
              action={
                <Link
                  href="/projects"
                  className="btn-ignite-secondary group px-4 py-2 text-xs font-semibold"
                >
                  Explore Project Gallery
                  <ArrowRight className="h-3.5 w-3.5 text-[#22D3EE] transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>

          {featuredProjects.length === 0 ? (
            <div className="ignite-card mt-7 rounded-2xl p-8 text-center">
              <Code2 className="mx-auto h-9 w-9 text-[#22D3EE]" />
              <h3 className="mt-3 font-heading text-lg font-semibold text-[var(--text-primary)]">
                Student Project Showcase Ready for Submissions
              </h3>
              <p className="mx-auto mt-1.5 max-w-lg text-sm text-[var(--text-secondary)]">
                IGNITE members can submit software, AI/ML, IoT, and open-source projects from the member portal for review and showcase publication.
              </p>
              <Link href="/dashboard/projects" className="btn-ignite-primary mt-4 px-5 py-2.5 text-xs">
                Submit a Project <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : featuredProjects.length === 1 ? (
            (() => {
              const proj = featuredProjects[0];
              const stack = safeJsonParse<string[]>(proj.techStack, []);
              const devs = safeJsonParse<Array<{ name: string; role?: string }>>(proj.contributors, []);
              const leadDev = devs[0]?.name || proj.author.profile?.fullName || "IGNITE Member";
              return (
                <Reveal className="mt-7">
                  <SpotlightCard className="group grid overflow-hidden rounded-2xl lg:grid-cols-12">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2.5px] bg-gradient-to-r from-[#06B6D4] via-[#A855F7] to-[#EC4899]"
                    />
                    {/* Visual Browser Frame Showcase */}
                    <div className="dark-surface relative border-b border-[var(--border-subtle)] bg-gradient-to-br from-[#172347] via-[#0B1126] to-[#050814] p-4 sm:p-6 lg:col-span-6 lg:border-r lg:border-b-0">
                      <div className="overflow-hidden rounded-xl border border-[#253559] bg-[#050814] shadow-2xl">
                        <div className="flex items-center justify-between gap-2 border-b border-[#1E2949] bg-[#0D1530] px-3 py-2">
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#EF4444]/85" />
                            <span className="h-2 w-2 rounded-full bg-[#F59E0B]/85" />
                            <span className="h-2 w-2 rounded-full bg-[#22C55E]/85" />
                          </div>
                          <span className="truncate font-mono text-[10px] text-[#94A3B8]">
                            {proj.liveDemoUrl ? proj.liveDemoUrl.replace(/^https?:\/\//, "") : proj.slug}
                          </span>
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#22D3EE]" />
                        </div>
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          {proj.thumbnailUrl ? (
                            <img
                              src={proj.thumbnailUrl}
                              alt={proj.title}
                              className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center bg-[#050814]">
                              <Code2 className="h-12 w-12 text-[#22D3EE]" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Details Side */}
                    <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-6">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full border border-[#06B6D4]/45 bg-gradient-to-r from-[#06B6D4]/15 to-[#8B5CF6]/15 px-3 py-1 font-mono text-[11px] font-semibold text-[#22D3EE]">
                            {proj.category}
                          </span>
                          <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#F472B6]">
                            FEATURED BUILD
                          </span>
                        </div>
                        <Link href={`/projects/${proj.slug}`}>
                          <h3 className="mt-4 font-heading text-2xl font-bold text-[var(--text-primary)] transition group-hover:text-[#22D3EE] sm:text-3xl">
                            {proj.title}
                          </h3>
                        </Link>
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {proj.shortDescription}
                        </p>

                        <div className="mt-5">
                          <p className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                            Architecture Stack
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {stack.slice(0, 6).map((tech) => (
                              <span
                                key={tech}
                                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/85 px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
                        <div className="text-xs text-[var(--text-secondary)]">
                          Developer:{" "}
                          <span className="font-semibold text-[var(--text-primary)]">{leadDev}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          {proj.githubUrl && (
                            <a
                              href={proj.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-ignite-secondary px-3.5 py-2 text-xs"
                              aria-label="GitHub Repository"
                            >
                              <Github className="h-3.5 w-3.5" /> Source
                            </a>
                          )}
                          {proj.liveDemoUrl && (
                            <a
                              href={proj.liveDemoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-ignite-primary px-4 py-2 text-xs"
                              aria-label="Live Demo"
                            >
                              Live App <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <Link
                            href={`/projects/${proj.slug}`}
                            className="inline-flex items-center gap-1 px-2 py-2 font-mono text-xs font-semibold text-[#A855F7] hover:text-[#22D3EE]"
                          >
                            Case Study <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })()
          ) : (
            <div
              className={cn(
                "mt-7 grid gap-5",
                featuredProjects.length === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"
              )}
            >
              {featuredProjects.map((proj, idx) => {
                const stack = safeJsonParse<string[]>(proj.techStack, []);
                const devs = safeJsonParse<Array<{ name: string; role?: string }>>(proj.contributors, []);
                const leadDev = devs[0]?.name || proj.author.profile?.fullName || "IGNITE Member";
                return (
                  <Reveal key={proj.id} delay={idx * 0.06}>
                    <SpotlightCard className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl hover:-translate-y-1">
                      <div>
                        <div className="dark-surface relative h-44 bg-gradient-to-br from-[#172347] to-[#050814] p-3.5">
                          {proj.thumbnailUrl ? (
                            <img
                              src={proj.thumbnailUrl}
                              alt={proj.title}
                              className="h-full w-full rounded-xl border border-[#253559] object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center rounded-xl border border-[#253559] bg-[#050814]/50">
                              <Code2 className="h-9 w-9 text-[#22D3EE]" />
                            </div>
                          )}
                        </div>
                        <div className="p-5 pb-0">
                          <span className="font-mono text-[11px] font-semibold text-[#A855F7]">
                            {proj.category}
                          </span>
                          <Link href={`/projects/${proj.slug}`}>
                            <h3 className="mt-1.5 font-heading text-lg font-bold text-[var(--text-primary)] transition group-hover:text-[#22D3EE] sm:text-xl">
                              {proj.title}
                            </h3>
                          </Link>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                            {proj.shortDescription}
                          </p>
                          <div className="mt-3.5 flex flex-wrap gap-1.5">
                            {stack.slice(0, 4).map((tech) => (
                              <span
                                key={tech}
                                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="mx-5 mt-5 mb-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs">
                        <span className="text-[var(--text-secondary)]">
                          Developer:{" "}
                          <span className="font-semibold text-[var(--text-primary)]">{leadDev}</span>
                        </span>
                        <div className="flex items-center gap-2.5">
                          {proj.githubUrl && (
                            <a
                              href={proj.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[var(--text-secondary)] transition hover:text-[#22D3EE]"
                              aria-label="GitHub Repository"
                            >
                              <Github className="h-4 w-4" />
                            </a>
                          )}
                          {proj.liveDemoUrl && (
                            <a
                              href={proj.liveDemoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#A855F7] transition hover:text-[#22D3EE]"
                              aria-label="Live Demo"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </SpotlightCard>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          G. LEARNING HUB PREVIEW — STRUCTURED TRACKS
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)]/70 bg-transparent py-12 sm:py-16">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeader
              index="05"
              eyebrow="Structured Curricula"
              title="Learning Hub"
              highlight="Preview"
              action={
                <Link
                  href="/learning-hub"
                  className="btn-ignite-secondary group px-4 py-2 text-xs font-semibold"
                >
                  Browse All Roadmaps
                  <ArrowRight className="h-3.5 w-3.5 text-[#22D3EE] transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {learningResources.map((res, idx) => {
              const vt = VIBRANT_THEMES[idx % VIBRANT_THEMES.length];
              return (
                <Reveal key={res.id} delay={idx * 0.04}>
                  <Link href={`/learning-hub/${res.slug}`} className="block h-full">
                    <SpotlightCard className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 hover:-translate-y-1">
                      <div
                        aria-hidden="true"
                        className={cn("absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r", vt.topBar)}
                      />
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold",
                              vt.pill
                            )}
                          >
                            <Layers className="h-3 w-3" />
                            {res.category.name}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-secondary)]">
                            <DifficultyBars level={res.difficulty} />
                            {res.difficulty}
                          </span>
                        </div>
                        <h3 className="mt-3.5 font-heading text-base font-bold text-[var(--text-primary)] transition group-hover:text-[#22D3EE] sm:text-lg">
                          {res.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                          {res.description}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px] text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-[#A855F7]" />
                          {res.resourceType.replace("_", " ")}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#22D3EE]" />
                          {res.estimatedTime || "Self-paced"}
                        </span>
                      </div>
                    </SpotlightCard>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          H1. FACULTY COORDINATORS — MENTORSHIP & ADVISORY BOARD
      ============================================================ */}
      {facultyCoordinators.length > 0 && (
        <section className="relative border-b border-[var(--border-subtle)]/70 bg-transparent py-12 sm:py-14">
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <SectionHeader
                index="06"
                eyebrow="Mentorship & Advisory"
                title="Faculty"
                highlight="Coordinators"
                action={
                  <Link
                    href="/about"
                    className="btn-ignite-secondary group px-4 py-2 text-xs font-semibold"
                  >
                    <GraduationCap className="h-3.5 w-3.5 text-[#22D3EE]" />
                    About GEC Jamui Advisory
                    <ArrowRight className="h-3.5 w-3.5 text-[#22D3EE] transition-transform group-hover:translate-x-0.5" />
                  </Link>
                }
              />
            </Reveal>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {facultyCoordinators.map((fc, idx) => {
                const vt = VIBRANT_THEMES[idx % VIBRANT_THEMES.length];
                return (
                  <Reveal key={fc.id} delay={idx * 0.04}>
                    <SpotlightCard className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 text-center hover:-translate-y-1">
                      <div
                        aria-hidden="true"
                        className={cn("absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r", vt.topBar)}
                      />
                      <div>
                        <div className="mx-auto h-22 w-22 rounded-full border border-[#8B5CF6]/45 bg-gradient-to-br from-[#8B5CF6]/25 via-[#06B6D4]/20 to-transparent p-1 transition duration-300 group-hover:border-[#22D3EE]">
                          <div className="h-full w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                            {fc.photoUrl ? (
                              <img
                                src={fc.photoUrl}
                                alt={fc.name}
                                className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center font-heading text-xl font-bold text-[#A855F7]">
                                {fc.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>
                        </div>
                        <h3 className="mt-3.5 font-heading text-base font-bold text-[var(--text-primary)] sm:text-lg">
                          {fc.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] font-medium text-[#A855F7]">
                          {fc.designation}
                        </p>
                        {fc.department && (
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            {fc.department}
                          </p>
                        )}
                      </div>
                      {(fc.githubUrl || fc.linkedinUrl) && (
                        <div className="mt-4 flex justify-center gap-2.5 border-t border-[var(--border-subtle)] pt-3">
                          {fc.githubUrl && (
                            <a
                              href={fc.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${fc.name} GitHub`}
                              className="text-[var(--text-secondary)] transition hover:text-[#22D3EE]"
                            >
                              <Github className="h-4 w-4" />
                            </a>
                          )}
                          {fc.linkedinUrl && (
                            <a
                              href={fc.linkedinUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${fc.name} LinkedIn`}
                              className="text-[var(--text-secondary)] transition hover:text-[#A855F7]"
                            >
                              <Linkedin className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      )}
                    </SpotlightCard>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          H2. TEAM PREVIEW — STUDENT LEADERSHIP & WINGS ONLY
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)]/70 bg-[var(--bg-secondary)]/55 py-12 sm:py-16">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeader
              index={facultyCoordinators.length > 0 ? "07" : "06"}
              eyebrow="Student Leadership & Wings"
              title="Meet the"
              highlight="Team"
              action={
                <Link
                  href="/team"
                  className="btn-ignite-secondary group px-4 py-2 text-xs font-semibold"
                >
                  View Full Directory
                  <ArrowRight className="h-3.5 w-3.5 text-[#22D3EE] transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>

          {teamPreview.length === 0 ? (
            <div className="ignite-card mt-7 rounded-2xl p-8 text-center">
              <Users className="mx-auto h-9 w-9 text-[#22D3EE]" />
              <h3 className="mt-3 font-heading text-lg font-semibold text-[var(--text-primary)]">
                Student Team Profiles Managed by Administrators
              </h3>
              <p className="mx-auto mt-1.5 max-w-lg text-sm text-[var(--text-secondary)]">
                Student Club Leads, Core Team, and Technical Wing profiles are added directly by authorized administrators without fabricated identities.
              </p>
              <Link href="/team" className="btn-ignite-secondary mt-4 px-5 py-2 text-xs">
                View Team Structure <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {teamPreview.map((member, idx) => {
                const vt = VIBRANT_THEMES[idx % VIBRANT_THEMES.length];
                return (
                  <Reveal key={member.id} delay={idx * 0.05}>
                    <SpotlightCard className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 text-center hover:-translate-y-1">
                      <div
                        aria-hidden="true"
                        className={cn("absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r", vt.topBar)}
                      />
                      <div>
                        <div className="mx-auto h-22 w-22 rounded-full border border-[#22D3EE]/45 bg-gradient-to-br from-[#06B6D4]/25 via-[#8B5CF6]/20 to-transparent p-1 transition duration-300 group-hover:border-[#A855F7]">
                          <div className="h-full w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                            {member.photoUrl ? (
                              <img
                                src={member.photoUrl}
                                alt={member.name}
                                className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center font-heading text-xl font-bold text-[#22D3EE]">
                                {member.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>
                        </div>
                        <h3 className="mt-3.5 font-heading text-base font-bold text-[var(--text-primary)] sm:text-lg">
                          {member.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] font-medium text-[#22D3EE]">
                          {member.designation}
                        </p>
                        {member.department && (
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            {member.department}
                          </p>
                        )}
                      </div>
                      {(member.githubUrl || member.linkedinUrl) && (
                        <div className="mt-4 flex justify-center gap-2.5 border-t border-[var(--border-subtle)] pt-3">
                          {member.githubUrl && (
                            <a
                              href={member.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${member.name} GitHub`}
                              className="text-[var(--text-secondary)] transition hover:text-[#22D3EE]"
                            >
                              <Github className="h-4 w-4" />
                            </a>
                          )}
                          {member.linkedinUrl && (
                            <a
                              href={member.linkedinUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${member.name} LinkedIn`}
                              className="text-[var(--text-secondary)] transition hover:text-[#A855F7]"
                            >
                              <Linkedin className="h-4 w-4" />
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
        </div>
      </section>

      {/* ============================================================
          I. FINAL JOIN IGNITE COMMAND BANNER
      ============================================================ */}
      <section className="relative bg-transparent py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="dark-surface relative overflow-hidden rounded-3xl border border-[#2A3B66] bg-[#070C1D]/95 px-6 py-12 text-center shadow-2xl sm:px-12 sm:py-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#06B6D4] via-[#A855F7] to-[#EC4899]"
              />
              <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/3 h-80 w-[520px] -translate-x-1/2"
                style={{
                  background: "radial-gradient(closest-side, rgba(6, 182, 212, 0.22), transparent 100%)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-10 -bottom-24 h-72 w-96"
                style={{
                  background: "radial-gradient(closest-side, rgba(236, 72, 153, 0.2), transparent 100%)",
                }}
              />

              <div className="relative mx-auto max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/45 bg-gradient-to-r from-[#06B6D4]/15 to-[#8B5CF6]/15 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-widest text-[#22D3EE] uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" />
                  IGNITE TECHNICAL &amp; INNOVATION CLUB
                </span>
                <div className="mt-4">
                  <CyberHeadingDecor>
                    <h2 className="cyber-heading-glow font-display text-2xl leading-tight font-extrabold tracking-wider text-[#F8FAFC] sm:text-4xl">
                      {cms.cta.heading}
                    </h2>
                  </CyberHeadingDecor>
                </div>
                <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                  {cms.cta.supportingText}
                </p>
                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    href={cms.cta.buttonUrl}
                    className="btn-ignite-primary group px-8 py-3.5 text-xs tracking-wider uppercase sm:text-sm"
                  >
                    {cms.cta.buttonLabel}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2A3B66] bg-[#101935]/90 px-7 py-3.5 text-xs font-semibold tracking-wider text-[#F8FAFC] uppercase transition hover:-translate-y-0.5 hover:border-[#22D3EE]/60 sm:text-sm"
                  >
                    Partner With Us
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
