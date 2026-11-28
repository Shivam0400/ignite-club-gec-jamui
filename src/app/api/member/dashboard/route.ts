import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const user = await requireAuth();

    const [
      registrations,
      upcomingEvents,
      projects,
      announcements,
      notifications,
      certificates,
      learningProgress,
      pointEntries,
      notificationPref,
    ] = await Promise.all([
      prisma.eventRegistration.findMany({
        where: { userId: user.id },
        include: {
          event: {
            include: { category: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.event.findMany({
        where: { deletedAt: null, published: true, status: { in: ["UPCOMING", "ONGOING"] } },
        include: { category: true },
        orderBy: { startDate: "asc" },
        take: 6,
      }),
      prisma.project.findMany({
        where: { deletedAt: null, authorId: user.id },
        include: { submissions: { orderBy: { createdAt: "desc" }, take: 3 } },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.announcement.findMany({
        where: { published: true },
        orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
        take: 10,
      }),
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.certificate.findMany({
        where: { userId: user.id },
        include: { event: { select: { title: true } } },
        orderBy: { issuedAt: "desc" },
      }),
      prisma.learningProgress.findMany({
        where: { userId: user.id },
        include: { resource: { include: { category: true } } },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.leaderboardEntry.findMany({
        where: { userId: user.id },
        orderBy: { awardedAt: "desc" },
      }),
      prisma.notificationPreference.findUnique({
        where: { userId: user.id },
      }),
    ]);

    const totalPoints = pointEntries.reduce((acc, p) => acc + p.points, 0);

    return NextResponse.json({
      user,
      registrations,
      upcomingEvents,
      projects,
      announcements,
      notifications,
      certificates,
      learningProgress,
      pointEntries,
      totalPoints,
      notificationPref,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
}
