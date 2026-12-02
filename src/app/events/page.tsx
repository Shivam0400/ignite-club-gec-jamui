import type { Metadata } from "next";
import { Calendar } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { EventsExplorer } from "@/components/EventsExplorer";
import { getCachedEventsData } from "@/lib/public-cache";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events & Hackathons",
  description:
    "Discover hackathons, coding competitions, technical workshops, and seminars by IGNITE Technical & Innovation Club at GEC Jamui.",
};

export default async function EventsPage() {
  const { events, categories } = await getCachedEventsData();
  const openCount = events.filter((e) => e.registrationOpen).length;

  return (
    <PublicShell>
      <PageHeroBanner
        eyebrow="Events & Programs"
        title="Hackathons, Workshops &"
        highlight="Contests"
        description="Explore upcoming technical events, register solo or as a team, and receive verified registration passes inside your member portal."
        breadcrumbLabel="Events"
        rightSlot={
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#06B6D4]/35 bg-[#06B6D4]/12 text-[#22D3EE]">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-[var(--text-primary)]">
                {events.length} Events &bull; {openCount} Open
              </p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                {categories.length} Program Categories
              </p>
            </div>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <EventsExplorer events={events} categories={categories} />
      </div>
    </PublicShell>
  );
}
