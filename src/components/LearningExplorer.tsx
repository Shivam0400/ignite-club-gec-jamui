"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, Search, ArrowRight } from "lucide-react";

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
    <div className="space-y-8">
      <div className="ignite-card grid gap-4 rounded-2xl p-4 md:grid-cols-4">
        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A1AFC0]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roadmaps, topics..."
            className="w-full rounded-xl border border-[#263548] bg-[#080B12] py-2.5 pr-3 pl-10 text-sm text-[#F8FAFC] focus:border-[#FF6B2C] focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by topic"
          className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2.5 text-sm text-[#F8FAFC]"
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
          className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2.5 text-sm text-[#F8FAFC]"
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
          className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2.5 text-sm text-[#F8FAFC]"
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
        <div className="ignite-card rounded-2xl p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-[#FF6B2C]" />
          <p className="mt-3 font-heading text-lg font-semibold text-[#F8FAFC]">
            No learning resources match these filters
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((res) => (
            <Link
              key={res.id}
              href={`/learning-hub/${res.slug}`}
              className="ignite-card flex flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#FF6B2C]/15 px-2.5 py-1 font-mono text-[11px] text-[#FF6B2C]">
                    {res.category.name}
                  </span>
                  <span className="rounded-md border border-[#263548] bg-[#080B12] px-2 py-0.5 font-mono text-[10px] text-[#FFB347]">
                    {res.difficulty}
                  </span>
                </div>
                <h2 className="mt-4 font-heading text-lg font-semibold text-[#F8FAFC]">
                  {res.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm text-[#A1AFC0]">{res.description}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[#263548] pt-4 text-xs text-[#A1AFC0]">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Clock className="h-3.5 w-3.5 text-[#FFB347]" />
                  {res.estimatedTime || "Self-paced"}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#FF6B2C]">
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
