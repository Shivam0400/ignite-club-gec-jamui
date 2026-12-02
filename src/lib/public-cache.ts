import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

export function invalidatePublicCache() {
  try {
    revalidateTag("public-content");
    revalidateTag("site-settings");
  } catch {
    // Ignore when executed outside Next.js request context (e.g. CLI seed/e2e scripts)
  }
}

const fetchSiteSettingsUncached = async () => {
  const row = await prisma.websiteSetting
    .findUnique({ where: { key: "global" } })
    .catch(() => null);
  return {
    siteTitle:
      row?.siteTitle ||
      "IGNITE Technical & Innovation Club | Government Engineering College, Jamui",
    seoDescription:
      row?.seoDescription ||
      "Official digital ecosystem of IGNITE Technical & Innovation Club at Government Engineering College, Jamui. Ignite ideas. Build the future.",
    clubName: row?.clubName || "IGNITE Technical & Innovation Club",
    tagline: row?.tagline || "Ignite ideas. Build the future.",
    collegeName: row?.collegeName || "Government Engineering College, Jamui",
    collegeLocation: row?.collegeLocation || "Jamui, Bihar, India",
    logoUrl: row?.logoUrl || "/images/ignite-logo.jpg",
    contactEmail: row?.contactEmail || "contact@ignite-gecjamui.org",
    contactPhone: row?.contactPhone || "",
    collegeAddress: row?.collegeAddress || "Government Engineering College, Jamui, Bihar, India",
    socialLinks: safeJsonParse<Record<string, string>>(row?.socialLinks, {}),
    requireMemberApproval: row?.requireMemberApproval ?? false,
    maintenanceMode: row?.maintenanceMode ?? false,
  };
};

export const getCachedSiteSettings = cache(
  unstable_cache(fetchSiteSettingsUncached, ["site-settings-v1"], {
    revalidate: 60,
    tags: ["site-settings", "public-content"],
  })
);

export const getCachedHomeData = unstable_cache(
  async () => {
    const [
      homePage,
      activeMembers,
      eventsConducted,
      projectsBuilt,
      workshopsOrganized,
      featuredEvents,
      featuredProjects,
      learningResources,
      facultyCoordinators,
      teamPreview,
    ] = await Promise.all([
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
        where: { published: true, team: { slug: "faculty-coordinator" } },
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.teamMember.findMany({
        where: { published: true, team: { slug: { not: "faculty-coordinator" } } },
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
        take: 8,
      }),
    ]);

    return {
      homePage,
      liveCounts: {
        activeMembers,
        eventsConducted,
        projectsBuilt,
        workshopsOrganized,
      },
      featuredEvents: featuredEvents.map((e) => ({
        ...e,
        startDate: e.startDate.toISOString(),
      })),
      featuredProjects,
      learningResources,
      facultyCoordinators,
      teamPreview,
    };
  },
  ["home-data-v2"],
  { revalidate: 30, tags: ["public-content"] }
);

export const getCachedAboutData = unstable_cache(
  async () => {
    const [aboutPage, facultyCoordinators] = await Promise.all([
      prisma.pageContent.findUnique({ where: { slug: "about" } }),
      prisma.teamMember.findMany({
        where: { published: true, team: { slug: "faculty-coordinator" } },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    ]);
    return { aboutPage, facultyCoordinators };
  },
  ["about-data-v1"],
  { revalidate: 60, tags: ["public-content"] }
);

export const getCachedEventsData = unstable_cache(
  async () => {
    const [events, categories] = await Promise.all([
      prisma.event.findMany({
        where: { deletedAt: null, published: true },
        include: {
          category: true,
          _count: {
            select: {
              registrations: { where: { status: { in: ["CONFIRMED", "PENDING"] } } },
            },
          },
        },
        orderBy: [{ featured: "desc" }, { startDate: "asc" }],
      }),
      prisma.eventCategory.findMany({ orderBy: { name: "asc" } }),
    ]);

    return {
      events: events.map((e) => ({
        ...e,
        startDate: e.startDate.toISOString(),
        endDate: e.endDate.toISOString(),
        registrationDeadline: e.registrationDeadline.toISOString(),
      })),
      categories,
    };
  },
  ["events-data-v1"],
  { revalidate: 30, tags: ["public-content"] }
);

export const getCachedProjectsData = unstable_cache(
  async () => {
    return prisma.project.findMany({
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
  },
  ["projects-data-v1"],
  { revalidate: 30, tags: ["public-content"] }
);

export const getCachedLearningData = unstable_cache(
  async () => {
    const [resources, categories] = await Promise.all([
      prisma.learningResource.findMany({
        where: { deletedAt: null, published: true },
        include: { category: true },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      }),
      prisma.learningCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
    return { resources, categories };
  },
  ["learning-data-v1"],
  { revalidate: 60, tags: ["public-content"] }
);

export const getCachedTeamData = unstable_cache(
  async () => {
    return prisma.team.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        members: {
          where: { published: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });
  },
  ["team-data-v1"],
  { revalidate: 60, tags: ["public-content"] }
);

export const getCachedGalleryData = unstable_cache(
  async () => {
    return prisma.galleryAlbum.findMany({
      where: { published: true },
      include: {
        images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
  },
  ["gallery-data-v1"],
  { revalidate: 60, tags: ["public-content"] }
);

export const getCachedLeaderboardData = unstable_cache(
  async () => {
    const [entries, rules] = await Promise.all([
      prisma.leaderboardEntry.findMany({
        include: {
          user: {
            select: {
              id: true,
              profile: {
                select: { fullName: true, department: true, academicYear: true },
              },
            },
          },
        },
        orderBy: { awardedAt: "desc" },
      }),
      prisma.leaderboardRule.findMany({ where: { active: true }, orderBy: { points: "desc" } }),
    ]);
    return { entries, rules };
  },
  ["leaderboard-data-v1"],
  { revalidate: 30, tags: ["public-content"] }
);
