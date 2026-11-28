import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAuth } from "@/lib/auth";
import { isAdminPortalRole } from "@/lib/rbac";

export async function GET() {
  try {
    const user = await requireAuth();
    if (!isAdminPortalRole(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [
      totalMembers,
      activeMembers,
      pendingMembers,
      totalEvents,
      upcomingEvents,
      completedEvents,
      totalProjects,
      pendingProjects,
      unreadMessages,
      totalRegistrations,
      recentRegistrations,
      recentAnnouncements,
      recentAuditLogs,
      eventsByCategory,
      projectsByCategory,
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { deletedAt: null, status: "ACTIVE" } }),
      prisma.user.count({ where: { deletedAt: null, status: "PENDING" } }),
      prisma.event.count({ where: { deletedAt: null } }),
      prisma.event.count({ where: { deletedAt: null, status: "UPCOMING" } }),
      prisma.event.count({ where: { deletedAt: null, status: "COMPLETED" } }),
      prisma.project.count({ where: { deletedAt: null } }),
      prisma.project.count({ where: { deletedAt: null, status: "PENDING" } }),
      prisma.contactMessage.count({ where: { status: "UNREAD" } }),
      prisma.eventRegistration.count({ where: { status: { in: ["CONFIRMED", "PENDING"] } } }),
      prisma.eventRegistration.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          event: { select: { title: true, slug: true } },
        },
      }),
      prisma.announcement.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      }),
      prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
      }),
      prisma.eventCategory.findMany({
        include: { _count: { select: { events: { where: { deletedAt: null } } } } },
      }),
      prisma.project.groupBy({
        by: ["category"],
        where: { deletedAt: null },
        _count: { _all: true },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalMembers,
        activeMembers,
        pendingMembers,
        totalEvents,
        upcomingEvents,
        completedEvents,
        totalProjects,
        pendingProjects,
        unreadMessages,
        totalRegistrations,
      },
      recentRegistrations,
      recentAnnouncements,
      recentAuditLogs,
      analytics: {
        eventsByCategory: eventsByCategory.map((c) => ({
          name: c.name,
          count: c._count.events,
          color: c.color,
        })),
        projectsByCategory: projectsByCategory.map((p) => ({
          category: p.category,
          count: p._count._all,
        })),
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load admin overview" }, { status: 500 });
  }
}
