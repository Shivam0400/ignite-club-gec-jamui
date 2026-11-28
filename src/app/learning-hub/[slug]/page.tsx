import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, ExternalLink, FileText, PlayCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PublicShell } from "@/components/PublicShell";
import { LearningProgressButton } from "@/components/LearningProgressButton";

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
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/learning-hub"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A1AFC0] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Learning Hub
        </Link>

        <article className="ignite-card mt-6 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#FF6B2C]/15 px-3 py-1 font-mono text-xs text-[#FF6B2C]">
                {resource.category.name}
              </span>
              <span className="rounded-md border border-[#263548] bg-[#080B12] px-3 py-1 font-mono text-xs text-[#FFB347]">
                {resource.difficulty}
              </span>
              <span className="rounded-md border border-[#263548] bg-[#080B12] px-3 py-1 font-mono text-xs text-[#A1AFC0]">
                {resource.resourceType.replace("_", " ")}
              </span>
            </div>
            <LearningProgressButton
              resourceId={resource.id}
              initialStatus={progress?.status ?? null}
              isAuthenticated={Boolean(user)}
            />
          </div>

          <h1 className="mt-5 font-heading text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            {resource.title}
          </h1>
          <p className="mt-3 text-base text-[#A1AFC0]">{resource.description}</p>

          <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs text-[#A1AFC0]">
            <span>Curated by: {resource.authorName}</span>
            {resource.estimatedTime && <span>Est. Time: {resource.estimatedTime}</span>}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {resource.videoUrl && (
              <a
                href={resource.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <PlayCircle className="h-4 w-4" /> Watch Video
              </a>
            )}
            {resource.docsUrl && (
              <a
                href={resource.docsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <FileText className="h-4 w-4 text-[#FFB347]" /> Official Docs
              </a>
            )}
            {resource.fileUrl && (
              <a
                href={resource.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <Download className="h-4 w-4 text-[#22C55E]" /> Download Resource
              </a>
            )}
            {resource.externalUrl && (
              <a
                href={resource.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#263548] bg-[#0D1420] px-4 py-2.5 text-xs font-semibold text-[#FFB347]"
              >
                <ExternalLink className="h-4 w-4" /> External Link
              </a>
            )}
          </div>

          {resource.content && (
            <div className="mt-8 border-t border-[#263548] pt-6">
              <div className="whitespace-pre-line text-sm leading-relaxed text-[#F8FAFC]/90">
                {resource.content}
              </div>
            </div>
          )}
        </article>
      </div>
    </PublicShell>
  );
}
