"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Code2, ExternalLink, Github, Search, ArrowRight } from "lucide-react";
import { safeJsonParse } from "@/lib/utils";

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
    <div className="space-y-8">
      <div className="ignite-card flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A1AFC0]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title, stack, or domain..."
            className="w-full rounded-xl border border-[#263548] bg-[#080B12] py-2.5 pr-4 pl-10 text-sm text-[#F8FAFC] focus:border-[#FF6B2C] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3 py-2 font-mono text-xs transition ${
                category === cat
                  ? "bg-[#FF6B2C] text-white"
                  : "border border-[#263548] bg-[#080B12] text-[#A1AFC0] hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="ignite-card rounded-2xl p-12 text-center">
          <Code2 className="mx-auto h-10 w-10 text-[#FF6B2C]" />
          <h3 className="mt-3 font-heading text-lg font-semibold text-[#F8FAFC]">
            No published projects match this filter yet
          </h3>
          <p className="mt-1 text-sm text-[#A1AFC0]">
            Members can submit original projects from their dashboard for club review and showcase.
          </p>
          <Link
            href="/dashboard/projects"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Submit Your Project <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((proj) => {
            const stack = safeJsonParse<string[]>(proj.techStack, []);
            const devs = safeJsonParse<Array<{ name: string; role?: string }>>(proj.contributors, []);
            const leadDev = devs[0]?.name || proj.author.profile?.fullName || "IGNITE Member";
            return (
              <article key={proj.id} className="ignite-card flex flex-col justify-between overflow-hidden rounded-2xl">
                <div>
                  <div className="h-40 bg-gradient-to-br from-[#192536] to-[#080B12] p-4">
                    {proj.thumbnailUrl ? (
                      <img
                        src={proj.thumbnailUrl}
                        alt={proj.title}
                        className="h-full w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center rounded-xl border border-[#263548]/60 bg-[#080B12]/50">
                        <Code2 className="h-9 w-9 text-[#FF6B2C]" />
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <span className="font-mono text-[11px] text-[#FFB347]">{proj.category}</span>
                    <Link href={`/projects/${proj.slug}`}>
                      <h2 className="mt-1.5 font-heading text-xl font-semibold text-[#F8FAFC] hover:text-[#FF6B2C]">
                        {proj.title}
                      </h2>
                    </Link>
                    <p className="mt-2 line-clamp-3 text-sm text-[#A1AFC0]">{proj.shortDescription}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {stack.slice(0, 5).map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-[#263548] bg-[#192536] px-2 py-0.5 font-mono text-[11px] text-[#A1AFC0]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[#263548] px-6 py-4 text-xs">
                  <span className="text-[#A1AFC0]">
                    Developer: <span className="font-semibold text-[#F8FAFC]">{leadDev}</span>
                  </span>
                  <div className="flex items-center gap-3">
                    {proj.githubUrl && (
                      <a href={proj.githubUrl} target="_blank" rel="noreferrer" className="text-[#A1AFC0] hover:text-white">
                        <Github className="h-4 w-4" />
                      </a>
                    )}
                    {proj.liveDemoUrl && (
                      <a href={proj.liveDemoUrl} target="_blank" rel="noreferrer" className="text-[#FFB347] hover:text-[#FF6B2C]">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <Link href={`/projects/${proj.slug}`} className="font-semibold text-[#FF6B2C]">
                      Details
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
