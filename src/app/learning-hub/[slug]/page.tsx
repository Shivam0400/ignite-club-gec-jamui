import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, ExternalLink, FileText, PlayCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PublicShell } from "@/components/PublicShell";
import { LearningProgressButton } from "@/components/LearningProgressButton";
import { SpotlightCard } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export default async function LearningResourceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const resource = await prisma.learningResource.findFirst({
    where: { slug, deletedAt: null, published: true },
    include: { category: true },
  });

  if (!resource) notFound();

  const progress = user
    ? await prisma.learningProgress.findUnique({
        where: { userId_resourceId: { userId: user.id, resourceId: resource.id } },
      })
    : null;

  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/learning-hub"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--text-secondary)] transition hover:border-[#FF6B2C]/50 hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learning Hub
        </Link>

        <SpotlightCard className="mt-5 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-[#FF6B2C]/30 bg-[#FF6B2C]/12 px-3 py-1 font-mono text-xs font-semibold text-[#FF6B2C]">
                {resource.category.name}
              </span>
              <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1 font-mono text-xs text-[#FFB347]">
                {resource.difficulty}
              </span>
              <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
                {resource.resourceType.replace("_", " ")}
              </span>
            </div>
            <LearningProgressButton
              resourceId={resource.id}
              initialStatus={progress?.status ?? null}
              isAuthenticated={Boolean(user)}
            />
          </div>

          <h1 className="mt-4 font-heading text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            {resource.title}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--text-secondary)]">
            {resource.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs text-[var(--text-secondary)]">
            <span>Curated by: {resource.authorName}</span>
            {resource.estimatedTime && <span>Est. Time: {resource.estimatedTime}</span>}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {resource.videoUrl && (
              <a
                href={resource.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ignite-primary px-4 py-2 text-xs"
              >
                <PlayCircle className="h-4 w-4" /> Watch Video
              </a>
            )}
            {resource.docsUrl && (
              <a
                href={resource.docsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ignite-secondary px-4 py-2 text-xs"
              >
                <FileText className="h-4 w-4 text-[#FFB347]" /> Official Docs
              </a>
            )}
            {resource.fileUrl && (
              <a
                href={resource.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ignite-secondary px-4 py-2 text-xs"
              >
                <Download className="h-4 w-4 text-[#22C55E]" /> Download Resource
              </a>
            )}
            {resource.externalUrl && (
              <a
                href={resource.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ignite-secondary px-4 py-2 text-xs text-[#FFB347]"
              >
                <ExternalLink className="h-4 w-4" /> External Link
              </a>
            )}
          </div>

          {resource.content && (
            <div className="mt-6 border-t border-[var(--border-subtle)] pt-6">
              <div className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]/90">
                {resource.content}
              </div>
            </div>
          )}
        </SpotlightCard>
      </div>
    </PublicShell>
  );
}
