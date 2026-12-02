import type { Metadata } from "next";
import { Code2 } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { ProjectsExplorer } from "@/components/ProjectsExplorer";
import { getCachedProjectsData } from "@/lib/public-cache";
import { buildBreadcrumbJsonLd, buildPageMetadata, JsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects Showcase",
  description:
    "Explore student-built web apps, AI/ML models, IoT prototypes, and open-source projects from IGNITE Technical & Innovation Club at GEC Jamui.",
  path: "/projects",
  keywords: [
    "GEC Jamui student projects",
    "IGNITE projects showcase",
    "engineering student builds Jamui",
  ],
});

export default async function ProjectsPage() {
  const projects = await getCachedProjectsData();

  return (
    <PublicShell>
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects Showcase", path: "/projects" },
        ])}
      />
      <PageHeroBanner
        eyebrow="Developer Portfolio"
        title="Student Projects"
        highlight="Showcase"
        description="Verified software, AI/ML, cybersecurity, IoT, and open-source innovations engineered by IGNITE members at GEC Jamui."
        breadcrumbLabel="Projects"
        rightSlot={
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#06B6D4]/35 bg-[#06B6D4]/12 text-[#22D3EE]">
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
