import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LearningExplorer } from "@/components/LearningExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Learning Hub",
  description:
    "Structured engineering roadmaps, tutorials, project ideas, practice tracks, and curated courses by IGNITE Technical & Innovation Club.",
};

export default async function LearningHubPage() {
  const [resources, categories] = await Promise.all([
    prisma.learningResource.findMany({
      where: { deletedAt: null, published: true },
      include: { category: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
    prisma.learningCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <PublicShell>
      <PageHeroBanner
        eyebrow="Technical Curriculum"
        title="IGNITE"
        highlight="Learning Hub"
        description="Beginner to advanced roadmaps, hands-on tutorials, project briefs, and practice tracks curated across 16 core engineering topics."
        breadcrumbLabel="Learning Hub"
        rightSlot={
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-3 backdrop-blur-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/12 text-[#FF6B2C]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-[var(--text-primary)]">
                {resources.length} Tracks
              </p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                {categories.length} Core Topics
              </p>
            </div>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <LearningExplorer resources={resources} categories={categories} />
      </div>
    </PublicShell>
  );
}
