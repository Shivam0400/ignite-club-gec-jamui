"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Search, Users, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface EventItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  venue: string;
  mode: string;
  status: string;
  featured: boolean;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  registrationOpen: boolean;
  maxParticipants: number | null;
  bannerUrl: string | null;
  category: { id: string; name: string; slug: string; color: string };
  _count: { registrations: number };
}

export function EventsExplorer({
  events,
  categories,
}: {
  events: EventItem[];
  categories: Array<{ id: string; name: string; slug: string }>;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (statusFilter !== "ALL" && ev.status !== statusFilter) return false;
      if (categoryFilter !== "ALL" && ev.category.slug !== categoryFilter) return false;
      if (q) {
        const hay = `${ev.title} ${ev.summary} ${ev.venue} ${ev.category.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, search, statusFilter, categoryFilter]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="ignite-card grid gap-4 rounded-2xl p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A1AFC0]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, hackathons, workshops..."
            className="w-full rounded-xl border border-[#263548] bg-[#080B12] py-2.5 pr-4 pl-10 text-sm text-[#F8FAFC] placeholder-[#A1AFC0]/60 focus:border-[#FF6B2C] focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#FF6B2C] focus:outline-none"
        >
          <option value="ALL">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap gap-1.5">
          {["ALL", "UPCOMING", "ONGOING", "COMPLETED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`flex-1 rounded-xl px-3 py-2 font-mono text-xs font-medium transition ${
                statusFilter === st
                  ? "bg-[#FF6B2C] text-white"
                  : "border border-[#263548] bg-[#080B12] text-[#A1AFC0] hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="ignite-card rounded-2xl p-12 text-center">
          <Calendar className="mx-auto h-10 w-10 text-[#FF6B2C]" />
          <h3 className="mt-3 font-heading text-lg font-semibold text-[#F8FAFC]">
            No matching events found
          </h3>
          <p className="mt-1 text-sm text-[#A1AFC0]">
            Try clearing your filters or check back for upcoming announcements.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ev) => (
            <article
              key={ev.id}
              className="ignite-card flex flex-col justify-between overflow-hidden rounded-2xl transition hover:-translate-y-1"
            >
              <div>
                <div className="relative h-40 bg-gradient-to-br from-[#192536] via-[#121C2A] to-[#080B12] p-5">
                  {ev.bannerUrl && (
                    <img
                      src={ev.bannerUrl}
                      alt={ev.title}
                      className="absolute inset-0 h-full w-full object-cover opacity-35"
                    />
                  )}
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#FF6B2C]/40 bg-[#080B12]/80 px-3 py-1 font-mono text-[11px] text-[#FFB347]">
                      {ev.category.name}
                    </span>
                    <span className="rounded-full bg-[#080B12]/80 px-2.5 py-1 font-mono text-[11px] text-[#F8FAFC]">
                      {ev.status}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between font-mono text-xs text-[#A1AFC0]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#FF6B2C]" />
                      {formatDate(ev.startDate, true)}
                    </span>
                    <span>{ev.mode}</span>
                  </div>
                  <h2 className="mt-2 font-heading text-xl font-semibold text-[#F8FAFC]">
                    {ev.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-[#A1AFC0]">{ev.summary}</p>
                  <div className="mt-4 space-y-1.5 text-xs text-[#A1AFC0]">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#FFB347]" />
                      {ev.venue}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#FF6B2C]" />
                      {ev._count.registrations} registered
                      {ev.maxParticipants ? ` / ${ev.maxParticipants} max` : ""}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#263548] px-6 py-4">
                <Link
                  href={`/events/${ev.slug}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#ff7d45]"
                >
                  {ev.registrationOpen ? "View Details & Register" : "View Event Details"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
