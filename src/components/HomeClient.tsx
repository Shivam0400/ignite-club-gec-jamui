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
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { InnovationCore } from "@/components/InnovationCore";
import {
  AnimatedCounter,
  CyberHeadingDecor,
  Reveal,
  SectionHeader,
  SpotlightCard,
  TechCircuitCanvas,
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
            step <= filled ? "bg-[#FF6B2C]" : "bg-[var(--border-subtle)]"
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
      <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-45" />
        <TechCircuitCanvas />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/4 h-[380px] w-[580px] -translate-x-1/2 rounded-full bg-[#FF6B2C]/14 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 h-[300px] w-[420px] rounded-full bg-[#FFB347]/10 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Brand Identity + Editorial Copy */}
            <div className="text-center lg:col-span-7 lg:text-left">
              {/* Integrated Identity Pill with Logo */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-3 rounded-full border border-[#FF6B2C]/35 bg-[var(--bg-card)]/90 py-1.5 pr-4 pl-2 shadow-sm backdrop-blur-md"
              >
                {cms.hero.showLogo ? (
                  <BrandLogo size={28} src={logoUrl} priority className="border-[#FF6B2C]/70" />
                ) : (
                  <Sparkles className="ml-1.5 h-3.5 w-3.5 text-[#FF6B2C]" />
                )}
                <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#FFB347] uppercase">
                  {cms.hero.upperLabel}
                </span>
              </motion.div>

              {/* Dramatic Display Headline */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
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
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 font-mono text-sm font-medium tracking-wide text-[#FFB347] sm:text-base lg:justify-start">
                <span className="text-[#FF6B2C]">//</span>
                {taglineWords.map((word, idx) => (
                  <motion.span
                    key={`${word}-${idx}`}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.16 + idx * 0.06 }}
                  >
                    {word}
                  </motion.span>
                ))}
              </div>

              {/* Supporting Text */}
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24 }}
                className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg lg:mx-0"
              >
                {cms.hero.supportingText}
              </motion.p>

              {/* Institution Line */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.32 }}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 px-3 py-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[var(--text-primary)]/90 uppercase"
              >
                <MapPin className="h-3.5 w-3.5 text-[#FF6B2C]" />
                {cms.hero.collegeLabel}
              </motion.div>

              {/* Dual Action Buttons */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.38 }}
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
          B. STATISTICS — COMPACT TELEMETRY STRIP
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        <div className="dot-matrix-bg pointer-events-none absolute inset-0 opacity-45" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid divide-y divide-[var(--border-subtle)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {resolvedStats.map((stat, i) => (
              <Reveal key={stat.key} delay={i * 0.05} y={10}>
                <div className="group relative flex flex-col justify-between px-4 py-6 transition hover:bg-[var(--bg-card)]/65 sm:px-6 sm:py-7">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold tracking-widest text-[#FF6B2C] uppercase">
                      METRIC // 0{i + 1}
                    </span>
                    {stat.isSample && (
                      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-0.5 font-mono text-[9px] text-[#FFB347]">
                        Sample
                      </span>
                    )}
                  </div>
                  <div className="mt-2 font-heading text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                    <AnimatedCounter value={stat.displayValue} suffix={stat.suffix} />
                  </div>
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)] sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          C. ABOUT IGNITE — ASYMMETRIC EDITORIAL + PILLARS MATRIX
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] py-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 h-64 w-64 -translate-y-1/2 rounded-full bg-[#FF6B2C]/8 blur-[110px]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            <Reveal className="lg:col-span-5">
              <div className="border-l-2 border-[#FF6B2C] pl-4">
                <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FF6B2C] uppercase">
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
              {cms.intro.pillars.map((pillar, idx) => (
                <Reveal key={pillar.title} delay={idx * 0.06}>
                  <SpotlightCard className="group h-full rounded-2xl p-5 hover:-translate-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-[#FF6B2C]">
                        0{idx + 1} / PILLAR
                      </span>
                      <span className="h-1.5 w-6 rounded-full bg-[var(--border-subtle)] transition-colors group-hover:bg-[#FF6B2C]" />
                    </div>
                    <h3 className="mt-2.5 font-heading text-lg font-bold text-[var(--text-primary)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                      {pillar.description}
                    </p>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          D. TECHNICAL DOMAINS — 4x2 WING MATRIX
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-12 sm:py-16">
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-25" />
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
              return (
                <Reveal key={domain.title} delay={idx * 0.035}>
                  <SpotlightCard className="group flex h-full flex-col justify-between rounded-2xl p-5 hover:-translate-y-1">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/12 text-[#FF6B2C] transition duration-300 group-hover:scale-105 group-hover:bg-[#FF6B2C] group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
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
                      <span className="font-mono text-[10px] font-medium text-[#FFB347]">
                        {domain.tag}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C]/60 transition-transform group-hover:scale-150 group-hover:bg-[#FF6B2C]" />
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
      <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] py-12 sm:py-16">
        <div className="diagonal-mesh-bg pointer-events-none absolute inset-0" />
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
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF6B2C] transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>

          {featuredEvents.length === 0 ? (
            <div className="ignite-card mt-7 rounded-2xl p-8 text-center">
              <Calendar className="mx-auto h-9 w-9 text-[#FF6B2C]" />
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
                    <div className="dark-surface relative h-40 overflow-hidden bg-gradient-to-br from-[#192536] via-[#121C2A] to-[#080B12] p-4">
                      <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-30" />
                      {ev.bannerUrl && (
                        <img
                          src={ev.bannerUrl}
                          alt={ev.title}
                          className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-105"
                        />
                      )}
                      <div className="relative flex items-center justify-between gap-2">
                        <span className="keep-white rounded-full border border-[#FF6B2C]/45 bg-[#080B12]/85 px-3 py-1 font-mono text-[10px] font-semibold text-[#FFB347] backdrop-blur-md">
                          {ev.category.name}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold backdrop-blur-md",
                            ev.registrationOpen
                              ? "border border-[#22C55E]/40 bg-[#080B12]/85 text-[#22C55E]"
                              : "border border-[#263548] bg-[#080B12]/85 text-[#CBD5E1]"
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
                        <span className="keep-white inline-flex items-center gap-1.5 rounded-md bg-[#080B12]/80 px-2.5 py-1 font-mono text-[11px] text-[#E2E8F0] backdrop-blur-md">
                          <Calendar className="h-3 w-3 text-[#FF6B2C]" />
                          {formatDate(ev.startDate, true)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h3 className="font-heading text-lg font-bold text-[var(--text-primary)] transition group-hover:text-[#FF6B2C] sm:text-xl">
                          {ev.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                          {ev.summary}
                        </p>
                        <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FFB347]" />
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
      <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 h-72 w-72 -translate-y-1/2 rounded-full bg-[#FF6B2C]/8 blur-[120px]"
        />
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
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF6B2C] transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>

          {featuredProjects.length === 0 ? (
            <div className="ignite-card mt-7 rounded-2xl p-8 text-center">
              <Code2 className="mx-auto h-9 w-9 text-[#FF6B2C]" />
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
            /* Single Featured Spotlight — Eliminates 2-column empty void! */
            (() => {
              const proj = featuredProjects[0];
              const stack = safeJsonParse<string[]>(proj.techStack, []);
              const devs = safeJsonParse<Array<{ name: string; role?: string }>>(proj.contributors, []);
              const leadDev = devs[0]?.name || proj.author.profile?.fullName || "IGNITE Member";
              return (
                <Reveal className="mt-7">
                  <SpotlightCard className="group grid overflow-hidden rounded-2xl lg:grid-cols-12">
                    {/* Visual Browser Frame Showcase */}
                    <div className="dark-surface relative border-b border-[var(--border-subtle)] bg-gradient-to-br from-[#192536] via-[#0D1420] to-[#080B12] p-4 sm:p-6 lg:col-span-6 lg:border-r lg:border-b-0">
                      <div className="overflow-hidden rounded-xl border border-[#263548] bg-[#080B12] shadow-2xl">
                        <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0F172A] px-3 py-2">
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#EF4444]/80" />
                            <span className="h-2 w-2 rounded-full bg-[#F59E0B]/80" />
                            <span className="h-2 w-2 rounded-full bg-[#22C55E]/80" />
                          </div>
                          <span className="truncate font-mono text-[10px] text-[#94A3B8]">
                            {proj.liveDemoUrl ? proj.liveDemoUrl.replace(/^https?:\/\//, "") : proj.slug}
                          </span>
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#22C55E]" />
                        </div>
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          {proj.thumbnailUrl ? (
                            <img
                              src={proj.thumbnailUrl}
                              alt={proj.title}
                              className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center bg-[#080B12]">
                              <Code2 className="h-12 w-12 text-[#FF6B2C]" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Details Side */}
                    <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-6">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full border border-[#FF6B2C]/40 bg-[#FF6B2C]/12 px-3 py-1 font-mono text-[11px] font-semibold text-[#FF6B2C]">
                            {proj.category}
                          </span>
                          <span className="font-mono text-[11px] text-[#FFB347]">
                            FEATURED BUILD
                          </span>
                        </div>
                        <Link href={`/projects/${proj.slug}`}>
                          <h3 className="mt-4 font-heading text-2xl font-bold text-[var(--text-primary)] transition group-hover:text-[#FF6B2C] sm:text-3xl">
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
                                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)]"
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
                            className="inline-flex items-center gap-1 px-2 py-2 font-mono text-xs font-semibold text-[#FFB347] hover:text-[#FF6B2C]"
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
                        <div className="relative h-44 bg-gradient-to-br from-[#192536] to-[#080B12] p-3.5">
                          {proj.thumbnailUrl ? (
                            <img
                              src={proj.thumbnailUrl}
                              alt={proj.title}
                              className="h-full w-full rounded-xl border border-[#263548]/70 object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center rounded-xl border border-[#263548]/60 bg-[#080B12]/50">
                              <Code2 className="h-9 w-9 text-[#FF6B2C]" />
                            </div>
                          )}
                        </div>
                        <div className="p-5 pb-0">
                          <span className="font-mono text-[11px] font-semibold text-[#FFB347]">
                            {proj.category}
                          </span>
                          <Link href={`/projects/${proj.slug}`}>
                            <h3 className="mt-1.5 font-heading text-lg font-bold text-[var(--text-primary)] transition group-hover:text-[#FF6B2C] sm:text-xl">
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
                              className="text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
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
                              className="text-[#FFB347] transition hover:text-[#FF6B2C]"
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
      <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] py-12 sm:py-16">
        <div className="dot-matrix-bg pointer-events-none absolute inset-0 opacity-30" />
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
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF6B2C] transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {learningResources.map((res, idx) => (
              <Reveal key={res.id} delay={idx * 0.04}>
                <Link href={`/learning-hub/${res.slug}`} className="block h-full">
                  <SpotlightCard className="group flex h-full flex-col justify-between rounded-2xl p-5 hover:-translate-y-1">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#FF6B2C]/30 bg-[#FF6B2C]/12 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#FF6B2C]">
                          <Layers className="h-3 w-3" />
                          {res.category.name}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-secondary)]">
                          <DifficultyBars level={res.difficulty} />
                          {res.difficulty}
                        </span>
                      </div>
                      <h3 className="mt-3.5 font-heading text-base font-bold text-[var(--text-primary)] transition group-hover:text-[#FF6B2C] sm:text-lg">
                        {res.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {res.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px] text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-[#FFB347]" />
                        {res.resourceType.replace("_", " ")}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#FF6B2C]" />
                        {res.estimatedTime || "Self-paced"}
                      </span>
                    </div>
                  </SpotlightCard>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          H. TEAM PREVIEW — LEADERSHIP & MENTORSHIP CARDS
      ============================================================ */}
      <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-12 sm:py-16">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeader
              index="06"
              eyebrow="Student Leadership & Wings"
              title="Meet the"
              highlight="Team"
              action={
                <Link
                  href="/team"
                  className="btn-ignite-secondary group px-4 py-2 text-xs font-semibold"
                >
                  View Full Directory
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF6B2C] transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>

          {teamPreview.length === 0 ? (
            <div className="ignite-card mt-7 rounded-2xl p-8 text-center">
              <Users className="mx-auto h-9 w-9 text-[#FF6B2C]" />
              <h3 className="mt-3 font-heading text-lg font-semibold text-[var(--text-primary)]">
                Team Profiles Managed by Administrators
              </h3>
              <p className="mx-auto mt-1.5 max-w-lg text-sm text-[var(--text-secondary)]">
                Faculty Coordinators, Club Leads, Core Team, and Technical Wing profiles are added directly by authorized administrators without fabricated identities.
              </p>
              <Link href="/team" className="btn-ignite-secondary mt-4 px-5 py-2 text-xs">
                View Team Structure <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {teamPreview.map((member, idx) => (
                <Reveal key={member.id} delay={idx * 0.05}>
                  <SpotlightCard className="group flex h-full flex-col justify-between rounded-2xl p-5 text-center hover:-translate-y-1">
                    <div>
                      <div className="mx-auto h-22 w-22 rounded-full border border-[#FF6B2C]/40 bg-gradient-to-br from-[#FF6B2C]/25 to-transparent p-1 transition duration-300 group-hover:border-[#FF6B2C]">
                        <div className="h-full w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                          {member.photoUrl ? (
                            <img
                              src={member.photoUrl}
                              alt={member.name}
                              className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-heading text-xl font-bold text-[#FFB347]">
                              {member.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                      </div>
                      <h3 className="mt-3.5 font-heading text-base font-bold text-[var(--text-primary)] sm:text-lg">
                        {member.name}
                      </h3>
                      <p className="mt-0.5 font-mono text-[11px] font-medium text-[#FF6B2C]">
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
                            className="text-[var(--text-secondary)] transition hover:text-[#FF6B2C]"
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
                            className="text-[var(--text-secondary)] transition hover:text-[#FF6B2C]"
                          >
                            <Linkedin className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    )}
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          I. FINAL JOIN IGNITE COMMAND BANNER
      ============================================================ */}
      <section className="relative bg-[var(--bg-primary)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="dark-surface relative overflow-hidden rounded-3xl border border-[#263548] bg-[#0B101C] px-6 py-12 text-center shadow-2xl sm:px-12 sm:py-14">
              <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[520px] -translate-x-1/2 rounded-full bg-[#FF6B2C]/22 blur-[120px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-10 -bottom-24 h-56 w-72 rounded-full bg-[#FFB347]/15 blur-[100px]"
              />

              <div className="relative mx-auto max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#FF6B2C]/40 bg-[#FF6B2C]/12 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-widest text-[#FFB347] uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-[#FF6B2C]" />
                  IGNITE TECHNICAL &amp; INNOVATION CLUB
                </span>
                <div className="mt-4">
                  <CyberHeadingDecor>
                    <h2 className="cyber-heading-glow font-display text-2xl leading-tight font-extrabold tracking-wider text-[#F8FAFC] sm:text-4xl">
                      {cms.cta.heading}
                    </h2>
                  </CyberHeadingDecor>
                </div>
                <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-[#A1AFC0] sm:text-base">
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
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#263548] bg-[#121C2A]/90 px-7 py-3.5 text-xs font-semibold tracking-wider text-[#F8FAFC] uppercase transition hover:-translate-y-0.5 hover:border-[#FF6B2C]/60 sm:text-sm"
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
