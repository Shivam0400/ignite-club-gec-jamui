import type { Metadata } from "next";
import { Code2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { ProjectsExplorer } from "@/components/ProjectsExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects Showcase",
  description:
    "Explore student-built web apps, AI/ML models, IoT prototypes, and open-source projects from IGNITE Technical & Innovation Club at GEC Jamui.",
};

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    where: { deletedAt: null, published: true, status: "APPROVED" },
    include: {
      author: {
        select: {
          profile: { select: { fullName: true, department: true } },
        },
      },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return (
    <PublicShell>
      <PageHeroBanner
        eyebrow="Developer Portfolio"
        title="Student Projects"
        highlight="Showcase"
        description="Verified software, AI/ML, cybersecurity, IoT, and open-source innovations engineered by IGNITE members at GEC Jamui."
        breadcrumbLabel="Projects"
        rightSlot={
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-3 backdrop-blur-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/12 text-[#FF6B2C]">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-[var(--text-primary)]">
                {projects.length} Shipped {projects.length === 1 ? "Build" : "Builds"}
              </p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                Verified &amp; Deployed
              </p>
            </div>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <ProjectsExplorer projects={projects} />
      </div>
    </PublicShell>
  );
}
