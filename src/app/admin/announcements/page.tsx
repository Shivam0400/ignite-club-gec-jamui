"use client";

import React, { useEffect, useState } from "react";
import { Megaphone, Pin, Trash2 } from "lucide-react";
import { useToast } from "@/components/Providers";
import { formatDate } from "@/lib/utils";

interface AnnouncementRow {
  id: string;
  title: string;
  content: string;
  priority: string;
  audience: string;
  pinned: boolean;
  published: boolean;
  createdAt: string;
}

export default function AdminAnnouncementsPage() {
  const { toast } = useToast();
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState("NORMAL");
  const [audience, setAudience] = useState("ALL");
  const [pinned, setPinned] = useState(false);

  const load = () => {
    fetch("/api/admin/announcements")
      .then((r) => r.json())
      .then((d) => setAnnouncements(d.announcements || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, priority, audience, pinned, published: true, notifyMembers: true }),
    });
    if (res.ok) {
      toast({ type: "success", title: "Announcement Published & Members Notified" });
      setTitle("");
      setContent("");
      load();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/announcements?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ type: "success", title: "Announcement Deleted" });
      load();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Announcements</h1>
        <p className="text-sm text-[#A1AFC0]">Broadcast updates directly to member portals and notifications.</p>
      </div>

      <form onSubmit={handleCreate} className="ignite-card space-y-4 rounded-2xl p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Announcement Title *"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white sm:col-span-2"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          >
            <option value="LOW">Low</option>
            <option value="NORMAL">Normal</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
        <textarea
          required
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Announcement message..."
          className="w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
        />
        <div className="flex flex-wrap items-center gap-4">
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-xs text-white"
          >
            <option value="ALL">All Members</option>
            <option value="TEAM_LEADERS">Team Leaders &amp; Staff</option>
          </select>
          <label className="flex items-center gap-2 text-xs text-[#A1AFC0]">
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} className="accent-[#FF6B2C]" />
            Pin Announcement
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-5 py-2 text-xs font-semibold text-white"
          >
            <Megaphone className="h-3.5 w-3.5" /> Publish
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {announcements.map((a) => (
          <div key={a.id} className="ignite-card flex items-start justify-between gap-4 rounded-2xl p-5">
            <div>
              <div className="flex items-center gap-2">
                {a.pinned && <Pin className="h-3.5 w-3.5 text-[#FF6B2C]" />}
                <span className="rounded bg-[#FF6B2C]/15 px-2 py-0.5 font-mono text-[10px] text-[#FFB347]">
                  {a.priority}
                </span>
                <span className="font-mono text-[10px] text-[#A1AFC0]">{formatDate(a.createdAt, true)}</span>
              </div>
              <h3 className="mt-2 font-heading text-base font-semibold text-white">{a.title}</h3>
              <p className="mt-1 text-xs text-[#A1AFC0]">{a.content}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(a.id)}
              className="rounded-lg border border-[#EF4444]/40 p-2 text-[#EF4444]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
