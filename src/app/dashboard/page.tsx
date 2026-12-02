import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Award, Bell, BookOpen, Calendar, Code2, Megaphone, Trophy } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SpotlightCard } from "@/components/MotionPrimitives";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const [
    registrations,
    upcomingEvents,
    projects,
    announcements,
    notifications,
    certificates,
    progressCount,
    pointEntries,
  ] = await Promise.all([
    prisma.eventRegistration.findMany({
      where: { userId: user.id },
      include: { event: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.event.findMany({
      where: { deletedAt: null, published: true, status: { in: ["UPCOMING", "ONGOING"] } },
      orderBy: { startDate: "asc" },
      take: 4,
    }),
    prisma.project.findMany({
      where: { deletedAt: null, authorId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.announcement.findMany({
      where: { published: true },
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.certificate.count({ where: { userId: user.id } }),
    prisma.learningProgress.count({ where: { userId: user.id, status: "COMPLETED" } }),
    prisma.leaderboardEntry.findMany({ where: { userId: user.id } }),
  ]);

  const totalPoints = pointEntries.reduce((s, p) => s + p.points, 0);
  const memberName = user.profile?.fullName || user.email;

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <SpotlightCard className="flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-widest text-[#FF6B2C] uppercase">
            Member Portal
          </span>
          <h1 className="mt-1 font-heading text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Welcome back, {memberName}.
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {user.profile?.department || "GEC Jamui"} &bull;{" "}
            {user.profile?.academicYear || "Student Member"} &bull; Status:{" "}
            <span className="font-semibold text-[#22C55E]">{user.status}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/dashboard/projects" className="btn-ignite-primary px-4 py-2.5 text-xs">
            Submit Project
          </Link>
          <Link href="/events" className="btn-ignite-secondary px-4 py-2.5 text-xs">
            Browse Events
          </Link>
        </div>
      </SpotlightCard>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SpotlightCard className="rounded-2xl p-5">
          <Calendar className="h-5 w-5 text-[#FF6B2C]" />
          <p className="mt-3 font-heading text-2xl font-bold text-[var(--text-primary)]">
            {registrations.length}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Registered Events</p>
        </SpotlightCard>
        <SpotlightCard className="rounded-2xl p-5">
          <Code2 className="h-5 w-5 text-[#FFB347]" />
          <p className="mt-3 font-heading text-2xl font-bold text-[var(--text-primary)]">
            {projects.length}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Project Submissions</p>
        </SpotlightCard>
        <SpotlightCard className="rounded-2xl p-5">
          <BookOpen className="h-5 w-5 text-[#38BDF8]" />
          <p className="mt-3 font-heading text-2xl font-bold text-[var(--text-primary)]">
            {progressCount}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Completed Roadmaps</p>
        </SpotlightCard>
        <SpotlightCard className="rounded-2xl p-5">
          <Trophy className="h-5 w-5 text-[#22C55E]" />
          <p className="mt-3 font-heading text-2xl font-bold text-[var(--text-primary)]">
            {totalPoints} pts &bull; {certificates} certs
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Leaderboard &amp; Certificates</p>
        </SpotlightCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Announcements & Upcoming Events */}
        <div className="space-y-6 lg:col-span-7">
          <SpotlightCard className="rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--text-primary)]">
                <Megaphone className="h-4 w-4 text-[#FF6B2C]" /> Club Announcements
              </h2>
            </div>
            <div className="mt-4 space-y-2.5">
              {announcements.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No active announcements.</p>
              ) : (
                announcements.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{a.title}</p>
                      <span className="rounded bg-[#FF6B2C]/15 px-2 py-0.5 font-mono text-[10px] text-[#FFB347]">
                        {a.priority}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {a.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </SpotlightCard>

          <SpotlightCard className="rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
                Upcoming Events
              </h2>
              <Link href="/events" className="text-xs text-[#FFB347] hover:underline">
                View All
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {upcomingEvents.map((ev) => (
                <Link
                  key={ev.id}
                  href={`/events/${ev.slug}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5 transition hover:border-[#FF6B2C]/50"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{ev.title}</p>
                    <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {formatDate(ev.startDate, true)} &bull; {ev.venue}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#FF6B2C]" />
                </Link>
              ))}
            </div>
          </SpotlightCard>
        </div>

        {/* Notifications & Registrations */}
        <div className="space-y-6 lg:col-span-5">
          <SpotlightCard className="rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--text-primary)]">
                <Bell className="h-4 w-4 text-[#FFB347]" /> Recent Notifications
              </h2>
              <Link href="/dashboard/notifications" className="text-xs text-[#FFB347] hover:underline">
                Manage
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {notifications.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No notifications yet.</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3 text-xs ${
                      n.isRead
                        ? "border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-[var(--text-secondary)]"
                        : "border-[#FF6B2C]/40 bg-[#FF6B2C]/10 text-[var(--text-primary)]"
                    }`}
                  >
                    <p className="font-semibold">{n.title}</p>
                    <p className="mt-0.5 text-[11px] opacity-85">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          </SpotlightCard>

          <SpotlightCard className="rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--text-primary)]">
                <Award className="h-4 w-4 text-[#22C55E]" /> My Recent Registrations
              </h2>
              <Link href="/dashboard/events" className="text-xs text-[#FFB347] hover:underline">
                History
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {registrations.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  You have not registered for any events yet.
                </p>
              ) : (
                registrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{reg.event.title}</p>
                      <p className="font-mono text-[10px] text-[#FFB347]">{reg.registrationUid}</p>
                    </div>
                    <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[#22C55E]">
                      {reg.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}
