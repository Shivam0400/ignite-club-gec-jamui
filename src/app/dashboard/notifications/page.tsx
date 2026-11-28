"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { useToast } from "@/components/Providers";
import { formatDate } from "@/lib/utils";

interface NotifItem {
  id: string;
  type: string;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function MemberNotificationsPage() {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<NotifItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => setNotifications(d.notifications || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: string) => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "MARK_READ", id }),
    });
    load();
  };

  const markAllRead = async () => {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "MARK_ALL_READ" }),
    });
    if (res.ok) {
      toast({ type: "success", title: "All notifications marked as read" });
      load();
    }
  };

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-[#121C2A]" />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Notification Center</h1>
          <p className="text-sm text-[#A1AFC0]">
            Event updates, project review alerts, membership updates, and announcements.
          </p>
        </div>
        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-4 py-2 text-xs font-semibold text-white hover:border-[#FF6B2C]/50"
        >
          <CheckCheck className="h-4 w-4 text-[#22C55E]" /> Mark All as Read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="ignite-card rounded-2xl p-10 text-center">
          <Bell className="mx-auto h-10 w-10 text-[#FF6B2C]" />
          <p className="mt-3 text-sm text-[#A1AFC0]">No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && markRead(n.id)}
              className={`ignite-card cursor-pointer rounded-2xl p-5 transition ${
                n.isRead ? "opacity-75" : "border-[#FF6B2C]/50 bg-[#FF6B2C]/5"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#192536] px-2 py-0.5 font-mono text-[10px] text-[#FFB347]">
                      {n.type}
                    </span>
                    <span className="font-mono text-[10px] text-[#A1AFC0]">
                      {formatDate(n.createdAt, true)}
                    </span>
                  </div>
                  <h2 className="mt-2 font-heading text-base font-semibold text-white">{n.title}</h2>
                  <p className="mt-1 text-xs text-[#A1AFC0]">{n.message}</p>
                  {n.linkUrl && (
                    <Link
                      href={n.linkUrl}
                      className="mt-2 inline-block text-xs font-semibold text-[#FF6B2C] hover:underline"
                    >
                      Open Link &rarr;
                    </Link>
                  )}
                </div>
                {!n.isRead && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF6B2C]" />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
