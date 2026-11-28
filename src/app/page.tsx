import { prisma } from "@/lib/prisma";
import { PublicShell, getSiteSettings } from "@/components/PublicShell";
import { HomeClient } from "@/components/HomeClient";
import { DEFAULT_HOME_CMS, type HomeCmsContent } from "@/lib/cms-defaults";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    homePage,
    activeMembers,
    eventsConducted,
    projectsBuilt,
    workshopsOrganized,
    featuredEvents,
    featuredProjects,
    learningResources,
    teamPreview,
  ] = await Promise.all([
    getSiteSettings(),
    prisma.pageContent.findUnique({ where: { slug: "home" } }),
    prisma.user.count({ where: { deletedAt: null, status: "ACTIVE" } }),
    prisma.event.count({ where: { deletedAt: null, published: true } }),
    prisma.project.count({ where: { deletedAt: null, published: true, status: "APPROVED" } }),
    prisma.event.count({
      where: {
        deletedAt: null,
        published: true,
        category: { slug: "technical-workshops" },
      },
    }),
    prisma.event.findMany({
      where: { deletedAt: null, published: true },
      include: { category: { select: { name: true, color: true } } },
      orderBy: [{ featured: "desc" }, { startDate: "asc" }],
      take: 3,
    }),
    prisma.project.findMany({
      where: { deletedAt: null, published: true, status: "APPROVED" },
      include: { author: { select: { profile: { select: { fullName: true } } } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
    prisma.learningResource.findMany({
      where: { deletedAt: null, published: true },
      include: { category: { select: { name: true } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 6,
    }),
    prisma.teamMember.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: 4,
    }),
  ]);

  const cms = homePage
    ? safeJsonParse<HomeCmsContent>(homePage.publishedContent, DEFAULT_HOME_CMS)
    : DEFAULT_HOME_CMS;

  return (
    <PublicShell>
      <HomeClient
        cms={cms}
        logoUrl={settings.logoUrl}
        liveCounts={{
          activeMembers,
          eventsConducted,
          projectsBuilt,
          workshopsOrganized,
        }}
        featuredEvents={featuredEvents.map((e) => ({
          ...e,
          startDate: e.startDate.toISOString(),
        }))}
        featuredProjects={featuredProjects}
        learningResources={learningResources}
        teamPreview={teamPreview}
      />
    </PublicShell>
  );
}
