import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookText, ExternalLink, Github, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { formatDate, safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await prisma.project.findFirst({
    where: { slug, deletedAt: null, published: true, status: "APPROVED" },
    include: {
      author: {
        select: {
          profile: {
            select: { fullName: true, department: true, academicYear: true, githubUrl: true },
          },
        },
      },
    },
  });

  if (!project) notFound();

  const stack = safeJsonParse<string[]>(project.techStack, []);
  const images = safeJsonParse<string[]>(project.images, []);
  const contributors = safeJsonParse<Array<{ name: string; role?: string; github?: string }>>(
    project.contributors,
    []
  );

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A1AFC0] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Projects
        </Link>

        <div className="ignite-card mt-6 overflow-hidden rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="rounded-full border border-[#FF6B2C]/40 bg-[#FF6B2C]/10 px-3 py-1 font-mono text-xs text-[#FFB347]">
              {project.category}
            </span>
            <span className="font-mono text-xs text-[#A1AFC0]">
              Submitted {formatDate(project.submittedAt)}
            </span>
          </div>

          <h1 className="mt-4 font-heading text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-3 text-base text-[#A1AFC0]">{project.shortDescription}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#FF6B2C]/50"
              >
                <Github className="h-4 w-4" /> GitHub Repository
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#ff7d45]"
              >
                <ExternalLink className="h-4 w-4" /> Live Demo
              </a>
            )}
            {project.documentationUrl && (
              <a
                href={project.documentationUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#263548] bg-[#0D1420] px-4 py-2.5 text-xs font-semibold text-[#FFB347]"
              >
                <BookText className="h-4 w-4" /> Documentation
              </a>
            )}
          </div>

          {project.thumbnailUrl && (
            <div className="mt-8 overflow-hidden rounded-xl border border-[#263548]">
              <img src={project.thumbnailUrl} alt={project.title} className="max-h-[420px] w-full object-cover" />
            </div>
          )}

          <div className="mt-8 space-y-6">
            <div>
              <h2 className="font-heading text-xl font-semibold text-[#F8FAFC]">Architecture &amp; Details</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#A1AFC0]">
                {project.fullDescription}
              </p>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold tracking-wider text-[#F8FAFC] uppercase">
                Technology Stack
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[#263548] bg-[#192536] px-3 py-1 font-mono text-xs text-[#FFB347]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-[#F8FAFC] uppercase">
                <Users className="h-4 w-4 text-[#FF6B2C]" /> Developers &amp; Contributors
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {contributors.length > 0 ? (
                  contributors.map((c, i) => (
                    <div key={i} className="rounded-xl border border-[#263548] bg-[#080B12] p-3.5">
                      <p className="text-sm font-semibold text-white">{c.name}</p>
                      <p className="text-xs text-[#A1AFC0]">{c.role || "Developer"}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-[#263548] bg-[#080B12] p-3.5">
                    <p className="text-sm font-semibold text-white">
                      {project.author.profile?.fullName || "Project Lead"}
                    </p>
                    <p className="text-xs text-[#A1AFC0]">
                      Developer {project.author.profile?.department ? `• ${project.author.profile.department}` : ""}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${project.title} screenshot ${i + 1}`}
                    className="rounded-xl border border-[#263548] object-cover"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
