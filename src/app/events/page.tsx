import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { EventsExplorer } from "@/components/EventsExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events & Hackathons",
  description:
    "Discover hackathons, coding competitions, technical workshops, and seminars by IGNITE Technical & Innovation Club at GEC Jamui.",
};

export default async function EventsPage() {
  const [events, categories] = await Promise.all([
    prisma.event.findMany({
      where: { deletedAt: null, published: true },
      include: {
        category: true,
        _count: {
          select: {
            registrations: { where: { status: { in: ["CONFIRMED", "PENDING"] } } },
          },
        },
      },
      orderBy: [{ featured: "desc" }, { startDate: "asc" }],
    }),
    prisma.eventCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <PublicShell>
      <section className="border-b border-[#263548] bg-[#080B12] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
            Events &amp; Programs
          </span>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#F8FAFC] sm:text-5xl">
            Hackathons, Workshops &amp; Contests
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#A1AFC0]">
            Explore upcoming technical events, register solo or as a team, and receive verified registration passes inside your member portal.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <EventsExplorer
          events={events.map((e) => ({
            ...e,
            startDate: e.startDate.toISOString(),
            endDate: e.endDate.toISOString(),
            registrationDeadline: e.registrationDeadline.toISOString(),
          }))}
          categories={categories}
        />
      </div>
    </PublicShell>
  );
}
