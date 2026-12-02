"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Search, Users, ArrowRight } from "lucide-react";
import { SpotlightCard } from "@/components/MotionPrimitives";
import { cn, formatDate } from "@/lib/utils";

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
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="ignite-card grid gap-3 rounded-2xl p-3.5 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, hackathons, workshops..."
            className="ignite-input py-2.5 pr-4 pl-10 text-sm"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="ignite-input px-3.5 py-2.5 text-sm"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5 lg:col-span-4">
          {["ALL", "UPCOMING", "ONGOING", "COMPLETED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "flex-1 rounded-xl px-2.5 py-2 font-mono text-[11px] font-semibold transition",
                statusFilter === st
                  ? "bg-[#FF6B2C] text-white shadow-md shadow-[#FF6B2C]/25"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-[#FF6B2C]/50 hover:text-[var(--text-primary)]"
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <SpotlightCard className="rounded-2xl p-10 text-center">
          <Calendar className="mx-auto h-10 w-10 text-[#FF6B2C]" />
          <h3 className="mt-3 font-heading text-lg font-semibold text-[var(--text-primary)]">
            No matching events found
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Try clearing your filters or check back for upcoming announcements.
          </p>
        </SpotlightCard>
      ) : (
        <div
          className={cn(
            "grid gap-5",
            filtered.length === 1 ? "grid-cols-1" : "md:grid-cols-2 lg:grid-cols-3"
          )}
        >
          {filtered.map((ev) => {
            const pct =
              ev.maxParticipants && ev.maxParticipants > 0
                ? Math.min(100, Math.round((ev._count.registrations / ev.maxParticipants) * 100))
                : null;
            return (
              <SpotlightCard
                key={ev.id}
                className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl hover:-translate-y-1"
              >
                <div>
                  <div className="dark-surface relative h-40 overflow-hidden bg-gradient-to-br from-[#192536] via-[#121C2A] to-[#080B12] p-4">
                    <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-30" />
                    {ev.bannerUrl && (
                      <img
                        src={ev.bannerUrl}
                        alt={ev.title}
                        className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="relative flex items-center justify-between gap-2">
                      <span className="keep-white rounded-full border border-[#FF6B2C]/45 bg-[#080B12]/85 px-3 py-1 font-mono text-[10px] font-semibold text-[#FFB347]">
                        {ev.category.name}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold",
                          ev.registrationOpen
                            ? "border border-[#22C55E]/40 bg-[#080B12]/85 text-[#22C55E]"
                            : "border border-[#263548] bg-[#080B12]/85 text-[#F8FAFC]"
                        )}
                      >
                        {ev.registrationOpen && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                        )}
                        {ev.status}
                      </span>
                    </div>
                    <div className="relative mt-11 flex items-center justify-between">
                      <span className="keep-white inline-flex items-center gap-1.5 rounded-md bg-[#080B12]/80 px-2.5 py-1 font-mono text-[11px] text-[#F8FAFC]">
                        <Calendar className="h-3 w-3 text-[#FF6B2C]" />
                        {formatDate(ev.startDate, true)}
                      </span>
                      <span className="keep-white rounded-md bg-[#080B12]/80 px-2 py-1 font-mono text-[10px] text-[#FFB347]">
                        {ev.mode}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <h2 className="font-heading text-lg font-bold text-[var(--text-primary)] transition group-hover:text-[#FF6B2C] sm:text-xl">
                      {ev.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                      {ev.summary}
                    </p>
                    <div className="mt-4 space-y-2 text-xs text-[var(--text-secondary)]">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FFB347]" />
                        <span className="truncate">{ev.venue}</span>
                      </p>
                      <div className="space-y-1">
                        <p className="flex items-center justify-between font-mono text-[11px]">
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5 text-[#FF6B2C]" />
                            {ev._count.registrations} registered
                          </span>
                          {ev.maxParticipants && <span>Cap: {ev.maxParticipants}</span>}
                        </p>
                        {pct !== null && (
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#06B6D4] via-[#8B5CF6] to-[#EC4899]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[var(--border-subtle)] px-5 py-3.5">
                  <Link href={`/events/${ev.slug}`} className="btn-ignite-primary w-full px-4 py-2.5 text-xs">
                    {ev.registrationOpen ? "View Details & Register" : "View Event Details"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
