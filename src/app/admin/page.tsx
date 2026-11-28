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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#121C2A]" />
        ))}
      </div>
    );
  }

  const cards = [
    { label: "Total / Active Members", value: `${data.stats.totalMembers} / ${data.stats.activeMembers}`, icon: Users, color: "text-[#FF6B2C]", href: "/admin/members" },
    { label: "Pending Member Approvals", value: data.stats.pendingMembers, icon: Clock, color: "text-[#FFB347]", href: "/admin/members" },
    { label: "Events (Upcoming / Done)", value: `${data.stats.totalEvents} (${data.stats.upcomingEvents} / ${data.stats.completedEvents})`, icon: Calendar, color: "text-[#38BDF8]", href: "/admin/events" },
    { label: "Total Registrations", value: data.stats.totalRegistrations, icon: CheckCircle2, color: "text-[#22C55E]", href: "/admin/registrations" },
    { label: "Projects / Pending Review", value: `${data.stats.totalProjects} / ${data.stats.pendingProjects}`, icon: Code2, color: "text-[#FF6B2C]", href: "/admin/projects" },
    { label: "Unread Contact Messages", value: data.stats.unreadMessages, icon: Mail, color: "text-[#FFB347]", href: "/admin/messages" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white sm:text-3xl">
          Administrator Overview
        </h1>
        <p className="text-sm text-[#A1AFC0]">
          Real-time operational snapshot of IGNITE Technical &amp; Innovation Club.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="ignite-card rounded-2xl p-5 transition hover:-translate-y-0.5"
          >
            <c.icon className={`h-5 w-5 ${c.color}`} />
            <p className="mt-3 font-heading text-2xl font-bold text-white">{c.value}</p>
            <p className="mt-1 text-xs text-[#A1AFC0]">{c.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="ignite-card rounded-2xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-white">Recent Event Registrations</h2>
            <Link href="/admin/registrations" className="text-xs text-[#FFB347] hover:underline">
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.recentRegistrations.length === 0 ? (
              <p className="text-xs text-[#A1AFC0]">No registrations recorded yet.</p>
            ) : (
              data.recentRegistrations.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-[#263548] bg-[#080B12] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">{r.participantName}</p>
                    <p className="text-[11px] text-[#A1AFC0]">
                      {r.event.title} &bull; {r.registrationUid}
                    </p>
                  </div>
                  <span className="rounded bg-[#192536] px-2 py-0.5 font-mono text-[10px] text-[#22C55E]">
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="ignite-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-white">
                <Megaphone className="h-4 w-4 text-[#FF6B2C]" /> Recent Announcements
              </h2>
              <Link href="/admin/announcements" className="text-xs text-[#FFB347] hover:underline">
                Manage
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {data.recentAnnouncements.map((a) => (
                <div key={a.id} className="rounded-xl border border-[#263548] bg-[#080B12] p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{a.title}</span>
                    <span className="font-mono text-[10px] text-[#FFB347]">{a.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ignite-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-white">
                <Activity className="h-4 w-4 text-[#22C55E]" /> Recent Security &amp; Audit Activity
              </h2>
              <Link href="/admin/audit-logs" className="text-xs text-[#FFB347] hover:underline">
                View All
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {data.recentAuditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-center justify-between text-xs text-[#A1AFC0]">
                  <span className="font-mono text-[11px] text-[#F8FAFC]">{log.action}</span>
                  <span>{formatDate(log.createdAt, true)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
