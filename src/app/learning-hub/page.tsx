import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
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
      <section className="border-b border-[#263548] bg-[#080B12] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
            Technical Curriculum
          </span>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#F8FAFC] sm:text-5xl">
            IGNITE Learning Hub
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#A1AFC0]">
            Beginner to advanced roadmaps, hands-on tutorials, project briefs, and practice tracks curated across 16 core engineering topics.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <LearningExplorer resources={resources} categories={categories} />
      </div>
    </PublicShell>
  );
}
