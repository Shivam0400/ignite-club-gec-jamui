import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookText, ExternalLink, Github, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { SpotlightCard } from "@/components/MotionPrimitives";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  canonicalUrl,
  getSiteUrl,
  JsonLdScript,
} from "@/lib/seo";
import { formatDate, safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await prisma.project.findFirst({
    where: { slug, deletedAt: null, published: true, status: "APPROVED" },
    select: { title: true, shortDescription: true, category: true, thumbnailUrl: true, techStack: true },
  });

  if (!project) {
    return { title: "Project Not Found", robots: { index: false, follow: false } };
  }

  const stack = safeJsonParse<string[]>(project.techStack, []);
  return buildPageMetadata({
    title: project.title,
    description: project.shortDescription.replace(/\s+/g, " ").trim().slice(0, 160),
    path: `/projects/${slug}`,
    image: project.thumbnailUrl || undefined,
    keywords: [project.title, project.category, ...stack.slice(0, 5), "IGNITE GEC Jamui project"],
  });
}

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
  const siteUrl = getSiteUrl();
  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.shortDescription,
    url: canonicalUrl(`/projects/${project.slug}`),
    ...(project.thumbnailUrl
      ? {
          image: project.thumbnailUrl.startsWith("http")
            ? project.thumbnailUrl
            : `${siteUrl}${project.thumbnailUrl}`,
        }
      : {}),
    keywords: [project.category, ...stack].join(", "),
    datePublished: project.submittedAt.toISOString(),
    creator: {
      "@type": "Person",
      name: project.author?.profile?.fullName || "IGNITE Member",
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "IGNITE Technical & Innovation Club — GEC Jamui",
    },
    ...(project.liveDemoUrl ? { sameAs: project.liveDemoUrl } : {}),
  };

  return (
    <PublicShell>
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: project.title, path: `/projects/${project.slug}` },
        ])}
      />
      <JsonLdScript data={projectJsonLd} />
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--text-secondary)] transition hover:border-[#FF6B2C]/50 hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
        </Link>

        <SpotlightCard className="mt-5 overflow-hidden rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="rounded-full border border-[#FF6B2C]/40 bg-[#FF6B2C]/12 px-3 py-1 font-mono text-xs font-semibold text-[#FFB347]">
              {project.category}
            </span>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              Submitted {formatDate(project.submittedAt)}
            </span>
          </div>

          <h1 className="mt-3 font-heading text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--text-secondary)]">
            {project.shortDescription}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ignite-secondary px-4 py-2 text-xs"
              >
                <Github className="h-4 w-4" /> GitHub Repository
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ignite-primary px-5 py-2 text-xs"
              >
                <ExternalLink className="h-4 w-4" /> Live Demo
              </a>
            )}
            {project.documentationUrl && (
              <a
                href={project.documentationUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ignite-secondary px-4 py-2 text-xs text-[#FFB347]"
              >
                <BookText className="h-4 w-4" /> Documentation
              </a>
            )}
          </div>

          {project.thumbnailUrl && (
            <div className="dark-surface mt-6 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#080B12] shadow-lg">
              <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0F172A] px-3.5 py-2">
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]/80" />
                </div>
                <span className="truncate font-mono text-[10px] text-[#94A3B8]">
                  {project.liveDemoUrl || project.title}
                </span>
                <span className="h-2.5 w-6 shrink-0" />
              </div>
              <img
                src={project.thumbnailUrl}
                alt={project.title}
                className="max-h-[440px] w-full object-cover object-top"
              />
            </div>
          )}

          <div className="mt-6 space-y-6">
            <div>
              <h2 className="font-heading text-xl font-bold text-[var(--text-primary)]">
                Architecture &amp; Details
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                {project.fullDescription}
              </p>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
                Technology Stack
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 font-mono text-xs text-[#FFB347]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
                <Users className="h-4 w-4 text-[#FF6B2C]" /> Developers &amp; Contributors
              </h3>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {contributors.length > 0 ? (
                  contributors.map((c, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 p-3.5"
                    >
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{c.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{c.role || "Developer"}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 p-3.5">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {project.author.profile?.fullName || "Project Lead"}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Developer{" "}
                      {project.author.profile?.department
                        ? `• ${project.author.profile.department}`
                        : ""}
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
                    className="rounded-xl border border-[var(--border-subtle)] object-cover"
                  />
                ))}
              </div>
            )}
          </div>
        </SpotlightCard>
      </div>
    </PublicShell>
  );
}
