import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/about",
    "/events",
    "/projects",
    "/learning-hub",
    "/team",
    "/gallery",
    "/leaderboard",
    "/contact",
    "/join",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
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
      priority: 0.7,
    })),
    ...projects.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...resources.map((r) => ({
      url: `${baseUrl}/learning-hub/${r.slug}`,
      lastModified: r.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
