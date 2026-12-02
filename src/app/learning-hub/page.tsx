import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LearningExplorer } from "@/components/LearningExplorer";
import { getCachedLearningData } from "@/lib/public-cache";
import { buildBreadcrumbJsonLd, buildPageMetadata, JsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Learning Hub",
  description:
    "Structured engineering roadmaps, tutorials, project ideas, practice tracks, and curated courses by IGNITE Technical & Innovation Club.",
  path: "/learning-hub",
  keywords: [
    "IGNITE Learning Hub",
    "GEC Jamui engineering roadmaps",
    "DSA web development AI ML tutorials",
  ],
});

export default async function LearningHubPage() {
  const { resources, categories } = await getCachedLearningData();

  return (
    <PublicShell>
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Learning Hub", path: "/learning-hub" },
        ])}
      />
      <PageHeroBanner
        eyebrow="Technical Curriculum"
        title="IGNITE"
        highlight="Learning Hub"
        description="Beginner to advanced roadmaps, hands-on tutorials, project briefs, and practice tracks curated across 16 core engineering topics."
        breadcrumbLabel="Learning Hub"
        rightSlot={
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#06B6D4]/35 bg-[#06B6D4]/12 text-[#22D3EE]">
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
