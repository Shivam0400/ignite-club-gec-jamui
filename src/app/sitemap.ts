import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();

  const staticRoutes = [
    { path: "", freq: "daily" as const, priority: 1.0 },
    { path: "/about", freq: "weekly" as const, priority: 0.9 },
    { path: "/events", freq: "daily" as const, priority: 0.9 },
    { path: "/projects", freq: "weekly" as const, priority: 0.9 },
    { path: "/team", freq: "weekly" as const, priority: 0.9 },
    { path: "/learning-hub", freq: "weekly" as const, priority: 0.85 },
    { path: "/join", freq: "monthly" as const, priority: 0.85 },
    { path: "/leaderboard", freq: "daily" as const, priority: 0.8 },
    { path: "/gallery", freq: "weekly" as const, priority: 0.75 },
    { path: "/contact", freq: "monthly" as const, priority: 0.75 },
    { path: "/privacy", freq: "yearly" as const, priority: 0.3 },
    { path: "/terms", freq: "yearly" as const, priority: 0.3 },
  ].map((route) => ({
    url: `${baseUrl}${route.path || "/"}`,
    lastModified: new Date(),
    changeFrequency: route.freq,
    priority: route.priority,
  }));

  const [events, projects, resources] = await Promise.all([
    prisma.event.findMany({
      where: { deletedAt: null, published: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.project.findMany({
      where: { deletedAt: null, published: true, status: "APPROVED" },
      select: { slug: true, updatedAt: true },
    }),
    prisma.learningResource.findMany({
      where: { deletedAt: null, published: true },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    ...staticRoutes,
    ...events.map((e) => ({
      url: `${baseUrl}/events/${e.slug}`,
      lastModified: e.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...projects.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...resources.map((r) => ({
      url: `${baseUrl}/learning-hub/${r.slug}`,
      lastModified: r.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
