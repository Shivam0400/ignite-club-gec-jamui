"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Eye, EyeOff, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/Providers";
import { formatDate } from "@/lib/utils";

interface EventRow {
  id: string;
  title: string;
  slug: string;
  summary: string;
  venue: string;
  mode: string;
  status: string;
  published: boolean;
  featured: boolean;
  registrationOpen: boolean;
  startDate: string;
  category: { id: string; name: string };
  _count: { registrations: number };
}

export default function AdminEventsPage() {
  const { toast } = useToast();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [venue, setVenue] = useState("Main Auditorium, GEC Jamui");
  const [mode, setMode] = useState("OFFLINE");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [registrationDeadline, setRegistrationDeadline] = useState("");
  const [allowTeam, setAllowTeam] = useState(false);
  const [maxTeamSize, setMaxTeamSize] = useState(4);
  const [bannerUrl, setBannerUrl] = useState("");
  const [published, setPublished] = useState(true);

  const load = () => {
    fetch("/api/events?all=true")
      .then((r) => r.json())
      .then((d) => {
        setEvents(d.events || []);
        setCategories(d.categories || []);
        if (!categoryId && d.categories?.[0]?.id) {
          setCategoryId(d.categories[0].id);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const uploadBanner = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setBannerUrl(data.url);
      toast({ type: "success", title: "Banner Uploaded" });
    } else {
      toast({ type: "error", title: "Upload Failed", description: data.error });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary,
          description,
          categoryId,
          venue,
          mode,
          startDate,
          endDate: endDate || startDate,
          registrationDeadline: registrationDeadline || startDate,
          allowTeam,
          minTeamSize: 1,
          maxTeamSize: allowTeam ? maxTeamSize : 1,
          bannerUrl,
          published,
          featured: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Failed to Create Event", description: data.error });
        return;
      }
      toast({ type: "success", title: "Event Created" });
      setTitle("");
      setSummary("");
      setDescription("");
      setBannerUrl("");
      load();
    } finally {
      setCreating(false);
    }
  };

  const toggleField = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      toast({ type: "success", title: "Event Updated" });
      load();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ type: "success", title: "Event Removed" });
      load();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Events Management</h1>
        <p className="text-sm text-[#A1AFC0]">
          Create, publish, schedule, open/close registrations, and manage club events.
        </p>
      </div>

      <form onSubmit={handleCreate} className="ignite-card space-y-4 rounded-2xl p-6">
        <h2 className="font-heading text-lg font-bold text-white">Create New Event</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A1AFC0]">Event Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Venue *</label>
            <input
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
            >
              <option value="OFFLINE">Offline</option>
              <option value="ONLINE">Online</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Start Date &amp; Time *</label>
            <input
              required
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Registration Deadline *</label>
            <input
              required
              type="datetime-local"
              value={registrationDeadline}
              onChange={(e) => setRegistrationDeadline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-[#A1AFC0]">Summary *</label>
          <input
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-xs text-[#A1AFC0]">Detailed Description *</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-3.5 py-2 text-xs text-white">
            <Upload className="h-4 w-4" /> Upload Banner
            <input type="file" accept="image/*" onChange={uploadBanner} className="hidden" />
          </label>
          <label className="flex items-center gap-2 text-xs text-[#A1AFC0]">
            <input
              type="checkbox"
              checked={allowTeam}
              onChange={(e) => setAllowTeam(e.target.checked)}
              className="accent-[#FF6B2C]"
            />
            Allow Team Registrations (Max {maxTeamSize})
          </label>
          {allowTeam && (
            <input
              type="number"
              min={2}
              max={10}
              value={maxTeamSize}
              onChange={(e) => setMaxTeamSize(Number(e.target.value))}
              className="w-20 rounded-lg border border-[#263548] bg-[#080B12] px-2 py-1 text-xs text-white"
            />
          )}
          <label className="flex items-center gap-2 text-xs text-[#A1AFC0]">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="accent-[#FF6B2C]"
            />
            Publish Immediately
          </label>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-semibold text-white"
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Create Event
        </button>
      </form>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-[#121C2A]" />
      ) : (
        <div className="space-y-3">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="ignite-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#FF6B2C]/15 px-2 py-0.5 font-mono text-[10px] text-[#FFB347]">
                    {ev.category.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#A1AFC0]">
                    <Calendar className="mr-1 inline h-3 w-3" />
                    {formatDate(ev.startDate, true)}
                  </span>
                  <span className="font-mono text-[10px] text-[#22C55E]">
                    {ev._count.registrations} registrations
                  </span>
                </div>
                <h3 className="mt-1.5 font-heading text-lg font-semibold text-white">{ev.title}</h3>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => toggleField(ev.id, { published: !ev.published })}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#263548] bg-[#192536] px-3 py-1.5 text-xs text-white"
                >
                  {ev.published ? <Eye className="h-3.5 w-3.5 text-[#22C55E]" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {ev.published ? "Published" : "Draft"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleField(ev.id, { registrationOpen: !ev.registrationOpen })}
                  className="rounded-lg border border-[#263548] bg-[#080B12] px-3 py-1.5 text-xs text-[#FFB347]"
                >
                  {ev.registrationOpen ? "Reg Open" : "Reg Closed"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(ev.id)}
                  className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1.5 text-xs text-[#EF4444]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
