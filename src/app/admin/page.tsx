"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Mail,
  Megaphone,
  Users,
} from "lucide-react";
import { SpotlightCard } from "@/components/MotionPrimitives";
import { formatDate } from "@/lib/utils";

interface OverviewData {
  stats: {
    totalMembers: number;
    activeMembers: number;
    pendingMembers: number;
    totalEvents: number;
    upcomingEvents: number;
    completedEvents: number;
    totalProjects: number;
    pendingProjects: number;
    unreadMessages: number;
    totalRegistrations: number;
  };
  recentRegistrations: Array<{
    id: string;
    registrationUid: string;
    participantName: string;
    status: string;
    createdAt: string;
    event: { title: string; slug: string };
  }>;
  recentAnnouncements: Array<{
    id: string;
    title: string;
    priority: string;
    createdAt: string;
  }>;
  recentAuditLogs: Array<{
    id: string;
    action: string;
    actorEmail: string | null;
    entityType: string;
    createdAt: string;
  }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]"
          />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Total / Active Members",
      value: `${data.stats.totalMembers} / ${data.stats.activeMembers}`,
      icon: Users,
      color: "text-[#FF6B2C]",
      href: "/admin/members",
    },
    {
      label: "Pending Member Approvals",
      value: data.stats.pendingMembers,
      icon: Clock,
      color: "text-[#FFB347]",
      href: "/admin/members",
    },
    {
      label: "Events (Upcoming / Done)",
      value: `${data.stats.totalEvents} (${data.stats.upcomingEvents} / ${data.stats.completedEvents})`,
      icon: Calendar,
      color: "text-[#38BDF8]",
      href: "/admin/events",
    },
    {
      label: "Total Registrations",
      value: data.stats.totalRegistrations,
      icon: CheckCircle2,
      color: "text-[#22C55E]",
      href: "/admin/registrations",
    },
    {
      label: "Projects / Pending Review",
      value: `${data.stats.totalProjects} / ${data.stats.pendingProjects}`,
      icon: Code2,
      color: "text-[#FF6B2C]",
      href: "/admin/projects",
    },
    {
      label: "Unread Contact Messages",
      value: data.stats.unreadMessages,
      icon: Mail,
      color: "text-[#FFB347]",
      href: "/admin/messages",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-[11px] font-semibold tracking-widest text-[#FF6B2C] uppercase">
          Real-Time Telemetry
        </span>
        <h1 className="mt-1 font-heading text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
          Administrator Overview
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Real-time operational snapshot of IGNITE Technical &amp; Innovation Club.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="block">
            <SpotlightCard className="rounded-2xl p-5 transition hover:-translate-y-0.5">
              <c.icon className={`h-5 w-5 ${c.color}`} />
              <p className="mt-3 font-heading text-2xl font-bold text-[var(--text-primary)]">
                {c.value}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{c.label}</p>
            </SpotlightCard>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <SpotlightCard className="rounded-2xl p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
              Recent Event Registrations
            </h2>
            <Link href="/admin/registrations" className="text-xs text-[#FFB347] hover:underline">
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.recentRegistrations.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No registrations recorded yet.</p>
            ) : (
              data.recentRegistrations.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {r.participantName}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {r.event.title} &bull; {r.registrationUid}
                    </p>
                  </div>
                  <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[#22C55E]">
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </SpotlightCard>

        <div className="space-y-6 lg:col-span-6">
          <SpotlightCard className="rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--text-primary)]">
                <Megaphone className="h-4 w-4 text-[#FF6B2C]" /> Recent Announcements
              </h2>
              <Link href="/admin/announcements" className="text-xs text-[#FFB347] hover:underline">
                Manage
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {data.recentAnnouncements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--text-primary)]">{a.title}</span>
                    <span className="font-mono text-[10px] text-[#FFB347]">{a.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          <SpotlightCard className="rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--text-primary)]">
                <Activity className="h-4 w-4 text-[#22C55E]" /> Recent Security &amp; Audit Activity
              </h2>
              <Link href="/admin/audit-logs" className="text-xs text-[#FFB347] hover:underline">
                View All
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {data.recentAuditLogs.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between text-xs text-[var(--text-secondary)]"
                >
                  <span className="font-mono text-[11px] text-[var(--text-primary)]">
                    {log.action}
                  </span>
                  <span>{formatDate(log.createdAt, true)}</span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}
