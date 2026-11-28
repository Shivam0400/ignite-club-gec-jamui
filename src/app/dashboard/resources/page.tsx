import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, CheckCircle2, Clock, ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MemberResourcesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/resources");

  const [progress, resources] = await Promise.all([
    prisma.learningProgress.findMany({
      where: { userId: user.id },
      include: { resource: { include: { category: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.learningResource.findMany({
      where: { deletedAt: null, published: true },
      include: { category: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 9,
    }),
  ]);

  const statusMap = new Map(progress.map((p) => [p.resourceId, p.status]));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Learning Resources &amp; Progress</h1>
          <p className="text-sm text-[#A1AFC0]">
            Track your progress across club roadmaps, tutorials, and practice guides.
          </p>
        </div>
        <Link
          href="/learning-hub"
          className="rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white"
        >
          Open Full Learning Hub
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {resources.map((res) => {
          const st = statusMap.get(res.id);
          return (
            <Link
              key={res.id}
              href={`/learning-hub/${res.slug}`}
              className="ignite-card flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-[#FF6B2C]/15 px-2 py-0.5 font-mono text-[10px] text-[#FFB347]">
                    {res.category.name}
                  </span>
                  {st === "COMPLETED" ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#22C55E]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                    </span>
                  ) : st === "IN_PROGRESS" ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#FFB347]">
                      <Clock className="h-3.5 w-3.5" /> In Progress
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-[#A1AFC0]">{res.difficulty}</span>
                  )}
                </div>
                <h2 className="mt-3 font-heading text-base font-semibold text-white">{res.title}</h2>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#A1AFC0]">{res.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#263548] pt-3 text-xs text-[#FF6B2C]">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" /> {res.resourceType.replace("_", " ")}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
