"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, Search, ArrowRight, Layers } from "lucide-react";
import { SpotlightCard } from "@/components/MotionPrimitives";
import { cn } from "@/lib/utils";

interface ResourceItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: string;
  resourceType: string;
  authorName: string;
  estimatedTime: string | null;
  category: { id: string; name: string; slug: string };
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

export function LearningExplorer({
  resources,
  categories,
}: {
  resources: ResourceItem[];
  categories: Array<{ id: string; name: string; slug: string }>;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [difficulty, setDifficulty] = useState("ALL");
  const [type, setType] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      if (category !== "ALL" && r.category.slug !== category) return false;
      if (difficulty !== "ALL" && r.difficulty !== difficulty) return false;
      if (type !== "ALL" && r.resourceType !== type) return false;
      if (q) {
        const hay = `${r.title} ${r.description} ${r.category.name} ${r.authorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, search, category, difficulty, type]);

  return (
    <div className="space-y-6">
      <div className="ignite-card grid gap-3 rounded-2xl p-3.5 md:grid-cols-4">
        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roadmaps, topics..."
            className="ignite-input py-2.5 pr-3 pl-10 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by topic"
          className="ignite-input px-3 py-2.5 text-sm"
        >
          <option value="ALL">All 16 Topics</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          aria-label="Filter by difficulty"
          className="ignite-input px-3 py-2.5 text-sm"
        >
          <option value="ALL">All Levels</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          aria-label="Filter by resource type"
          className="ignite-input px-3 py-2.5 text-sm"
        >
          <option value="ALL">All Formats</option>
          <option value="ROADMAP">Roadmap</option>
          <option value="TUTORIAL">Tutorial</option>
          <option value="PROJECT_IDEA">Project Idea</option>
          <option value="PRACTICE">Practice</option>
          <option value="COURSE">Recommended Course</option>
          <option value="DOCUMENT">Document / PDF</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <SpotlightCard className="rounded-2xl p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-[#FF6B2C]" />
          <p className="mt-3 font-heading text-lg font-semibold text-[var(--text-primary)]">
            No learning resources match these filters
          </p>
        </SpotlightCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((res) => (
            <Link key={res.id} href={`/learning-hub/${res.slug}`} className="block h-full">
              <SpotlightCard className="group flex h-full flex-col justify-between rounded-2xl p-5 hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#FF6B2C]/30 bg-[#FF6B2C]/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FF6B2C]">
                      <Layers className="h-3 w-3" />
                      {res.category.name}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2 py-0.5 font-mono text-[10px] text-[#FFB347]">
                      <DifficultyBars level={res.difficulty} />
                      {res.difficulty}
                    </span>
                  </div>
                  <h2 className="mt-3.5 font-heading text-base font-bold text-[var(--text-primary)] transition group-hover:text-[#FF6B2C] sm:text-lg">
                    {res.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-3 text-sm text-[var(--text-secondary)]">
                    {res.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Clock className="h-3.5 w-3.5 text-[#FFB347]" />
                    {res.estimatedTime || "Self-paced"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#FF6B2C] transition group-hover:translate-x-0.5">
                    Open <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </SpotlightCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
