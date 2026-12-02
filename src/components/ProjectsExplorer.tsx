"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Code2, ExternalLink, Github, Search, ArrowRight } from "lucide-react";
import { SpotlightCard } from "@/components/MotionPrimitives";
import { cn, safeJsonParse } from "@/lib/utils";

const CATEGORIES = [
  "ALL",
  "Web Development",
  "App Development",
  "AI/ML",
  "Data Science",
  "Cybersecurity",
  "IoT",
  "Open Source",
  "Other Innovations",
];

interface ProjectItem {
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
  featured: boolean;
  author: {
    profile: { fullName: string; department: string | null } | null;
  };
}

export function ProjectsExplorer({ projects }: { projects: ProjectItem[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== "ALL" && p.category !== category) return false;
      if (q) {
        const hay = `${p.title} ${p.shortDescription} ${p.techStack} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, search, category]);

  return (
    <div className="space-y-6">
      <div className="ignite-card flex flex-col gap-3 rounded-2xl p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title, stack, or domain..."
            className="ignite-input py-2.5 pr-4 pl-10 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-xl px-3 py-1.5 font-mono text-[11px] font-medium transition",
                category === cat
                  ? "bg-[#FF6B2C] text-white shadow-md shadow-[#FF6B2C]/25"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-[#FF6B2C]/50 hover:text-[var(--text-primary)]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <SpotlightCard className="rounded-2xl p-10 text-center">
          <Code2 className="mx-auto h-10 w-10 text-[#FF6B2C]" />
          <h3 className="mt-3 font-heading text-lg font-semibold text-[var(--text-primary)]">
            No published projects match this filter yet
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Members can submit original projects from their dashboard for club review and showcase.
          </p>
          <Link href="/dashboard/projects" className="btn-ignite-primary mt-5 px-5 py-2.5 text-xs">
            Submit Your Project <ArrowRight className="h-4 w-4" />
          </Link>
        </SpotlightCard>
      ) : filtered.length === 1 ? (
        (() => {
          const proj = filtered[0];
          const stack = safeJsonParse<string[]>(proj.techStack, []);
          const devs = safeJsonParse<Array<{ name: string; role?: string }>>(proj.contributors, []);
          const leadDev = devs[0]?.name || proj.author.profile?.fullName || "IGNITE Member";
          return (
            <SpotlightCard className="group grid overflow-hidden rounded-2xl lg:grid-cols-12">
              <div className="dark-surface border-b border-[var(--border-subtle)] bg-gradient-to-br from-[#192536] via-[#0D1420] to-[#080B12] p-5 lg:col-span-6 lg:border-r lg:border-b-0">
                <div className="overflow-hidden rounded-xl border border-[#263548] bg-[#080B12] shadow-xl">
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
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    {proj.thumbnailUrl ? (
                      <img
                        src={proj.thumbnailUrl}
                        alt={proj.title}
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[#080B12]">
                        <Code2 className="h-10 w-10 text-[#FF6B2C]" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between p-6 lg:col-span-6">
                <div>
                  <span className="rounded-full border border-[#FF6B2C]/35 bg-[#FF6B2C]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#FFB347]">
                    {proj.category}
                  </span>
                  <Link href={`/projects/${proj.slug}`}>
                    <h2 className="mt-3 font-heading text-2xl font-bold text-[var(--text-primary)] transition group-hover:text-[#FF6B2C] sm:text-3xl">
                      {proj.title}
                    </h2>
                  </Link>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {proj.shortDescription}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {stack.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-primary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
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
                        className="btn-ignite-secondary px-3 py-1.5 text-xs"
                      >
                        <Github className="h-3.5 w-3.5" /> Source
                      </a>
                    )}
                    {proj.liveDemoUrl && (
                      <a
                        href={proj.liveDemoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-ignite-primary px-3.5 py-1.5 text-xs"
                      >
                        Live App <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="font-mono font-semibold text-[#FF6B2C] hover:underline"
                    >
                      Details &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          );
        })()
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((proj) => {
            const stack = safeJsonParse<string[]>(proj.techStack, []);
            const devs = safeJsonParse<Array<{ name: string; role?: string }>>(proj.contributors, []);
            const leadDev = devs[0]?.name || proj.author.profile?.fullName || "IGNITE Member";
            return (
              <SpotlightCard
                key={proj.id}
                className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl hover:-translate-y-1"
              >
                <div>
                  <div className="h-42 bg-gradient-to-br from-[#192536] to-[#080B12] p-3.5">
                    {proj.thumbnailUrl ? (
                      <img
                        src={proj.thumbnailUrl}
                        alt={proj.title}
                        className="h-full w-full rounded-xl object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center rounded-xl border border-[#263548]/60 bg-[#080B12]/50">
                        <Code2 className="h-9 w-9 text-[#FF6B2C]" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <span className="font-mono text-[11px] font-semibold text-[#FFB347]">
                      {proj.category}
                    </span>
                    <Link href={`/projects/${proj.slug}`}>
                      <h2 className="mt-1.5 font-heading text-lg font-bold text-[var(--text-primary)] transition group-hover:text-[#FF6B2C] sm:text-xl">
                        {proj.title}
                      </h2>
                    </Link>
                    <p className="mt-1.5 line-clamp-3 text-sm text-[var(--text-secondary)]">
                      {proj.shortDescription}
                    </p>
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {stack.slice(0, 5).map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-5 py-3.5 text-xs">
                  <span className="text-[var(--text-secondary)]">
                    Developer:{" "}
                    <span className="font-semibold text-[var(--text-primary)]">{leadDev}</span>
                  </span>
                  <div className="flex items-center gap-3">
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[var(--text-secondary)] hover:text-[#FF6B2C]"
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
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <Link href={`/projects/${proj.slug}`} className="font-semibold text-[#FF6B2C]">
                      Details
                    </Link>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
