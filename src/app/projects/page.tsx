import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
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
      <section className="border-b border-[#263548] bg-[#080B12] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
            Developer Portfolio
          </span>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#F8FAFC] sm:text-5xl">
            Student Projects Showcase
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#A1AFC0]">
            Verified software, AI/ML, cybersecurity, IoT, and open-source innovations engineered by IGNITE members at GEC Jamui.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ProjectsExplorer projects={projects} />
      </div>
    </PublicShell>
  );
}
