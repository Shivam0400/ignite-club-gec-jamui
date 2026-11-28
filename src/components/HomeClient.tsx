"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  AnimatedCounter,
  HeroTerminal,
  Reveal,
  SpotlightCard,
  TechCircuitCanvas,
} from "@/components/MotionPrimitives";
import type { HomeCmsContent } from "@/lib/cms-defaults";
import { formatDate, safeJsonParse } from "@/lib/utils";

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

export function HomeClient({
  cms,
  logoUrl,
  liveCounts,
  featuredEvents,
  featuredProjects,
  learningResources,
  teamPreview,
}: HomeClientProps) {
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
      {/* A. HERO SECTION */}
      <section className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        {/* Technical Grid + Interactive Constellation Canvas + Subtle Ambient Lighting */}
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-45" />
        <TechCircuitCanvas />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#FF6B2C]/14 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 h-[300px] w-[420px] rounded-full bg-[#FFB347]/10 blur-[120px]"
        />

        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pt-12 pb-20 text-center sm:px-6 sm:pt-18 lg:px-8 lg:pt-20">
          {/* Official Logo Entrance */}
          {cms.hero.showLogo && (
            <motion.div
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mb-7 rounded-full p-1.5 orange-glow-ring"
            >
              <BrandLogo size={108} src={logoUrl} priority className="border-2 border-[#FF6B2C]/65" />
            </motion.div>
          )}

          {/* Small Upper Label */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#FF6B2C]/35 bg-[var(--bg-card)]/90 px-4 py-1.5 font-mono text-xs font-medium tracking-widest text-[#FFB347] uppercase shadow-sm backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF6B2C]" />
            {cms.hero.upperLabel}
          </motion.div>

          {/* Staggered Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="max-w-4xl font-heading text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl"
          >
            <span className="block">{cms.hero.titleLine1}</span>
            <span className="mt-1 block bg-gradient-to-r from-[#FF6B2C] via-[#FFB347] to-[#FF6B2C] bg-clip-text text-transparent">
              {cms.hero.titleLine2}
            </span>
          </motion.h1>

          {/* Word-based Tagline Reveal */}
          <div className="mt-4 flex flex-wrap justify-center gap-x-2 font-mono text-sm tracking-wide text-[#FFB347] sm:text-base">
            {taglineWords.map((word, idx) => (
              <motion.span
                key={`${word}-${idx}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.3 + idx * 0.07 }}
              >
                {word}
              </motion.span>
            ))}
          </div>

          {/* Supporting Text */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.42 }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
          >
            {cms.hero.supportingText}
          </motion.p>

          {/* College Identification */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.52 }}
            className="mt-4 font-mono text-xs font-semibold tracking-[0.22em] text-[var(--text-primary)]/80 uppercase"
          >
            {cms.hero.collegeLabel}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.58 }}
            className="mt-8 flex flex-col items-center gap-4 sm:flex-row"
          >
            <Link
              href={cms.hero.primaryCtaUrl}
              className="group inline-flex min-w-[205px] items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-7 py-3.5 text-sm font-semibold tracking-wide text-white shadow-xl shadow-[#FF6B2C]/25 transition hover:-translate-y-0.5 hover:bg-[#ff7d45]"
            >
              {cms.hero.primaryCtaLabel}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href={cms.hero.secondaryCtaUrl}
              className="inline-flex min-w-[205px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-7 py-3.5 text-sm font-semibold tracking-wide text-[var(--text-primary)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#FF6B2C]/60"
            >
              {cms.hero.secondaryCtaLabel}
            </Link>
          </motion.div>

          {/* Interactive Developer CLI Preview */}
          <HeroTerminal />
        </div>
      </section>

      {/* B. CLUB INTRODUCTION */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <Reveal className="lg:col-span-5">
              <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
                About IGNITE
              </span>
              <h2 className="mt-3 font-heading text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                {cms.intro.heading}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)]">
                {cms.intro.summary}
              </p>
              <Link
                href={cms.intro.ctaUrl}
                className="mt-8 inline-flex items-center gap-2 rounded-xl border border-[#FF6B2C]/40 bg-[#FF6B2C]/10 px-5 py-3 text-sm font-semibold text-[#FFB347] transition hover:bg-[#FF6B2C]/20"
              >
                {cms.intro.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {cms.intro.pillars.map((pillar, idx) => (
                <Reveal key={pillar.title} delay={idx * 0.08}>
                  <SpotlightCard className="h-full rounded-2xl p-6">
                    <span className="font-mono text-xs font-semibold text-[#FF6B2C]">
                      0{idx + 1} / PILLAR
                    </span>
                    <h3 className="mt-2 font-heading text-xl font-semibold text-[var(--text-primary)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {pillar.description}
                    </p>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* C. COMMUNITY IMPACT */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {resolvedStats.map((stat, i) => (
              <Reveal key={stat.key} delay={i * 0.06}>
                <SpotlightCard className="rounded-2xl p-6 text-center">
                  <div className="font-heading text-4xl font-bold text-[var(--text-primary)]">
                    <AnimatedCounter value={stat.displayValue} suffix={stat.suffix} />
                  </div>
                  <p className="mt-2 text-sm font-medium text-[var(--text-secondary)]">{stat.label}</p>
                  {stat.isSample && (
                    <span className="mt-2 inline-block rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[10px] text-[#FFB347]">
                      Sample Value (Editable)
                    </span>
                  )}
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* D. WHAT WE DO */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
              Technical Domains
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
              What We Build &amp; Practice
            </h2>
            <p className="mt-3 text-base text-[var(--text-secondary)]">
              Focused engineering wings led by students, supported by structured tracks and hands-on sprints.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cms.domains.map((domain, idx) => {
              const Icon = ICON_MAP[domain.icon] || Code2;
              return (
                <Reveal key={domain.title} delay={idx * 0.04}>
                  <SpotlightCard className="group flex h-full flex-col justify-between rounded-2xl p-6 hover:-translate-y-1">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FF6B2C]/30 bg-[#FF6B2C]/10 text-[#FF6B2C] transition duration-300 group-hover:scale-105 group-hover:bg-[#FF6B2C] group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                          {domain.tag}
                        </span>
                      </div>
                      <h3 className="mt-5 font-heading text-lg font-semibold text-[var(--text-primary)]">
                        {domain.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {domain.description}
                      </p>
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. FEATURED EVENTS */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
                Calendar &amp; Competitions
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                Featured Events
              </h2>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFB347] hover:text-[#FF6B2C]"
            >
              View All Events <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredEvents.length === 0 ? (
            <div className="ignite-card mt-10 rounded-2xl p-10 text-center">
              <Calendar className="mx-auto h-10 w-10 text-[#FF6B2C]" />
              <p className="mt-3 font-heading text-lg font-semibold text-[var(--text-primary)]">
                Upcoming events are being scheduled
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Check back soon or subscribe through the member portal.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredEvents.map((ev, idx) => (
                <Reveal key={ev.id} delay={idx * 0.07}>
                  <SpotlightCard className="flex h-full flex-col rounded-2xl hover:-translate-y-1">
                    <div className="relative h-44 bg-gradient-to-br from-[#192536] via-[#121C2A] to-[#080B12] p-5">
                      {ev.bannerUrl && (
                        <img
                          src={ev.bannerUrl}
                          alt={ev.title}
                          className="absolute inset-0 h-full w-full object-cover opacity-35"
                        />
                      )}
                      <div className="relative flex items-center justify-between">
                        <span className="keep-white rounded-full border border-[#FF6B2C]/40 bg-[#080B12]/80 px-3 py-1 font-mono text-[11px] text-[#FFB347]">
                          {ev.category.name}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium ${
                            ev.registrationOpen
                              ? "bg-[#22C55E]/20 text-[#22C55E]"
                              : "bg-[#263548] text-[#A1AFC0]"
                          }`}
                        >
                          {ev.registrationOpen && (
                            <span className="relative flex h-2 w-2">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-75" />
                              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22C55E]" />
                            </span>
                          )}
                          {ev.registrationOpen ? "Registration Open" : ev.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
                          <Calendar className="h-3.5 w-3.5 text-[#FF6B2C]" />
                          {formatDate(ev.startDate, true)}
                        </p>
                        <h3 className="mt-2 font-heading text-xl font-semibold text-[var(--text-primary)]">
                          {ev.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm text-[var(--text-secondary)]">
                          {ev.summary}
                        </p>
                        <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                          <MapPin className="h-3.5 w-3.5 text-[#FFB347]" />
                          {ev.venue}
                        </p>
                      </div>
                      <div className="mt-6 flex items-center gap-3 border-t border-[var(--border-subtle)] pt-4">
                        <Link
                          href={`/events/${ev.slug}`}
                          className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-center text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#FF6B2C]/50"
                        >
                          View Details
                        </Link>
                        {ev.registrationOpen && (
                          <Link
                            href={`/events/${ev.slug}#register`}
                            className="flex-1 rounded-lg bg-[#FF6B2C] px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-[#ff7d45]"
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

      {/* F. FEATURED PROJECTS */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
                Student Engineering
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                Featured Projects
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFB347] hover:text-[#FF6B2C]"
            >
              Explore Project Gallery <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredProjects.length === 0 ? (
            <div className="ignite-card mt-10 rounded-2xl p-10 text-center">
              <Code2 className="mx-auto h-10 w-10 text-[#FF6B2C]" />
              <h3 className="mt-3 font-heading text-lg font-semibold text-[var(--text-primary)]">
                Student Project Showcase Ready for Submissions
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--text-secondary)]">
                IGNITE members can submit software, AI/ML, IoT, and open-source projects from the member portal for review and showcase publication.
              </p>
              <Link
                href="/dashboard/projects"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Submit a Project <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.map((proj, idx) => {
                const stack = safeJsonParse<string[]>(proj.techStack, []);
                const devs = safeJsonParse<Array<{ name: string; role?: string }>>(proj.contributors, []);
                const leadDev = devs[0]?.name || proj.author.profile?.fullName || "IGNITE Member";
                return (
                  <Reveal key={proj.id} delay={idx * 0.06}>
                    <SpotlightCard className="flex h-full flex-col justify-between overflow-hidden rounded-2xl hover:-translate-y-1">
                      <div>
                        <div className="h-44 bg-gradient-to-br from-[#192536] to-[#080B12] p-4">
                          {proj.thumbnailUrl ? (
                            <img
                              src={proj.thumbnailUrl}
                              alt={proj.title}
                              className="h-full w-full rounded-xl object-cover object-top"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center rounded-xl border border-[#263548]/60 bg-[#080B12]/50">
                              <Code2 className="h-9 w-9 text-[#FF6B2C]" />
                            </div>
                          )}
                        </div>
                        <div className="p-6 pb-0">
                          <span className="font-mono text-xs text-[#FFB347]">{proj.category}</span>
                          <Link href={`/projects/${proj.slug}`}>
                            <h3 className="mt-2 font-heading text-xl font-semibold text-[var(--text-primary)] hover:text-[#FF6B2C]">
                              {proj.title}
                            </h3>
                          </Link>
                          <p className="mt-2 text-sm text-[var(--text-secondary)]">
                            {proj.shortDescription}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {stack.slice(0, 4).map((tech) => (
                              <span
                                key={tech}
                                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="m-6 mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs">
                        <span className="text-[var(--text-secondary)]">
                          Developer: <span className="font-semibold text-[var(--text-primary)]">{leadDev}</span>
                        </span>
                        <div className="flex items-center gap-3">
                          {proj.githubUrl && (
                            <a
                              href={proj.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
                              className="text-[#FFB347] hover:text-[#FF6B2C]"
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

      {/* G. LEARNING HUB PREVIEW */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
                Structured Curricula
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                Learning Hub Preview
              </h2>
            </div>
            <Link
              href="/learning-hub"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFB347] hover:text-[#FF6B2C]"
            >
              Browse All Roadmaps <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {learningResources.map((res, idx) => (
              <Reveal key={res.id} delay={idx * 0.05}>
                <Link href={`/learning-hub/${res.slug}`} className="block h-full">
                  <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl p-6 hover:-translate-y-1">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-md bg-[#FF6B2C]/15 px-2.5 py-1 font-mono text-[11px] text-[#FF6B2C]">
                          {res.category.name}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                          {res.difficulty}
                        </span>
                      </div>
                      <h3 className="mt-4 font-heading text-lg font-semibold text-[var(--text-primary)]">
                        {res.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">
                        {res.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between font-mono text-xs text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-[#FFB347]" />
                        {res.resourceType.replace("_", " ")}
                      </span>
                      <span>{res.estimatedTime || "Self-paced"}</span>
                    </div>
                  </SpotlightCard>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* H. TEAM PREVIEW */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
                Student Leadership &amp; Wings
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                Meet the Team
              </h2>
            </div>
            <Link
              href="/team"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFB347] hover:text-[#FF6B2C]"
            >
              View Full Directory <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {teamPreview.length === 0 ? (
            <div className="ignite-card mt-10 rounded-2xl p-10 text-center">
              <Users className="mx-auto h-10 w-10 text-[#FF6B2C]" />
              <h3 className="mt-3 font-heading text-lg font-semibold text-[var(--text-primary)]">
                Team Profiles Managed by Administrators
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--text-secondary)]">
                Faculty Coordinators, Club Leads, Core Team, and Technical Wing profiles are added directly by authorized administrators without fabricated identities.
              </p>
              <Link
                href="/team"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
              >
                View Team Structure <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {teamPreview.map((member, idx) => (
                <Reveal key={member.id} delay={idx * 0.06}>
                  <SpotlightCard className="rounded-2xl p-6 text-center hover:-translate-y-1">
                    <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#FF6B2C]/45 bg-[var(--bg-elevated)]">
                      {member.photoUrl ? (
                        <img
                          src={member.photoUrl}
                          alt={member.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-heading text-xl font-bold text-[#FFB347]">
                          {member.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <h3 className="mt-4 font-heading text-lg font-semibold text-[var(--text-primary)]">
                      {member.name}
                    </h3>
                    <p className="font-mono text-xs text-[#FF6B2C]">{member.designation}</p>
                    {member.department && (
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{member.department}</p>
                    )}
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* I. COMMUNITY CTA */}
      <section className="relative bg-[var(--bg-primary)] py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-64 max-w-2xl -translate-y-1/2 rounded-full bg-[#FF6B2C]/12 blur-[110px]"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="font-heading text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
              {cms.cta.heading}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-[var(--text-secondary)] sm:text-lg">
              {cms.cta.supportingText}
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                href={cms.cta.buttonUrl}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-8 py-4 text-sm font-semibold tracking-wide text-white shadow-xl shadow-[#FF6B2C]/25 transition hover:-translate-y-0.5 hover:bg-[#ff7d45]"
              >
                {cms.cta.buttonLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-7 py-4 text-sm font-semibold text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:border-[#FF6B2C]/50"
              >
                Partner With Us
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
