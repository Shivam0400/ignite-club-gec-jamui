import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, MapPin, Trophy, Users, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PublicShell } from "@/components/PublicShell";
import { EventRegistrationBox } from "@/components/EventRegistrationBox";
import { SpotlightCard } from "@/components/MotionPrimitives";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  canonicalUrl,
  getSiteUrl,
  JsonLdScript,
} from "@/lib/seo";
import { formatDate, safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await prisma.event.findFirst({
    where: { slug, deletedAt: null, published: true },
    select: {
      title: true,
      description: true,
      bannerUrl: true,
      category: { select: { name: true } },
    },
  });

  if (!event) {
    return { title: "Event Not Found", robots: { index: false, follow: false } };
  }

  return buildPageMetadata({
    title: event.title,
    description: event.description.replace(/\s+/g, " ").trim().slice(0, 160),
    path: `/events/${slug}`,
    image: event.bannerUrl || undefined,
    keywords: [event.title, event.category.name, "IGNITE event GEC Jamui"],
  });
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const event = await prisma.event.findFirst({
    where: { slug, deletedAt: null, published: true },
    include: {
      category: true,
      _count: {
        select: {
          registrations: { where: { status: { in: ["CONFIRMED", "PENDING"] } } },
        },
      },
    },
  });

  if (!event) notFound();

  const existingRegistration = user
    ? await prisma.eventRegistration.findUnique({
        where: { eventId_userId: { eventId: event.id, userId: user.id } },
      })
    : null;

  const faqs = safeJsonParse<Array<{ question: string; answer: string }>>(event.faqs, []);
  const deadlinePassed = new Date() > event.registrationDeadline;
  const isFull = Boolean(event.maxParticipants && event._count.registrations >= event.maxParticipants);
  const siteUrl = getSiteUrl();
  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description.replace(/\s+/g, " ").trim().slice(0, 300),
    url: canonicalUrl(`/events/${event.slug}`),
    startDate: event.startDate.toISOString(),
    endDate: event.endDate.toISOString(),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode:
      event.mode === "ONLINE"
        ? "https://schema.org/OnlineEventAttendanceMode"
        : event.mode === "HYBRID"
          ? "https://schema.org/MixedEventAttendanceMode"
          : "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.venue,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Jamui",
        addressRegion: "Bihar",
        addressCountry: "IN",
      },
    },
    ...(event.bannerUrl
      ? {
          image: event.bannerUrl.startsWith("http")
            ? event.bannerUrl
            : `${siteUrl}${event.bannerUrl}`,
        }
      : {}),
    organizer: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "IGNITE Technical & Innovation Club — GEC Jamui",
      url: siteUrl,
    },
  };

  return (
    <PublicShell>
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Events", path: "/events" },
          { name: event.title, path: `/events/${event.slug}` },
        ])}
      />
      <JsonLdScript data={eventJsonLd} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--text-secondary)] transition hover:border-[#FF6B2C]/50 hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Events
        </Link>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* Main Details */}
          <div className="space-y-6 lg:col-span-8">
            <div className="ignite-card overflow-hidden rounded-2xl">
              <div className="relative bg-gradient-to-br from-[#192536] via-[#121C2A] to-[#080B12] p-6 sm:p-8">
                <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-30" />
                {event.bannerUrl && (
                  <img
                    src={event.bannerUrl}
                    alt={event.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                )}
                <div className="relative flex flex-wrap items-center gap-2">
                  <span className="keep-white rounded-full border border-[#FF6B2C]/45 bg-[#080B12]/85 px-3 py-1 font-mono text-xs text-[#FFB347]">
                    {event.category.name}
                  </span>
                  <span className="keep-white rounded-full bg-[#080B12]/85 px-3 py-1 font-mono text-xs text-white">
                    {event.mode}
                  </span>
                  <span className="keep-white rounded-full bg-[#080B12]/85 px-3 py-1 font-mono text-xs text-[#22C55E]">
                    {event.status}
                  </span>
                </div>
                <h1 className="keep-white relative mt-4 font-heading text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
                  {event.title}
                </h1>
              </div>

              <div className="grid gap-4 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 p-5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-secondary)]">
                    START DATE
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <Calendar className="h-3.5 w-3.5 text-[#FF6B2C]" />
                    {formatDate(event.startDate, true)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-secondary)]">
                    VENUE
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <MapPin className="h-3.5 w-3.5 text-[#FFB347]" />
                    {event.venue}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-secondary)]">
                    DEADLINE
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <Clock className="h-3.5 w-3.5 text-[#FF6B2C]" />
                    {formatDate(event.registrationDeadline)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-[var(--text-secondary)]">
                    PARTICIPANTS
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <Users className="h-3.5 w-3.5 text-[#22C55E]" />
                    {event._count.registrations}
                    {event.maxParticipants ? ` / ${event.maxParticipants}` : ""}
                  </p>
                </div>
              </div>
            </div>

            <SpotlightCard className="rounded-2xl p-6">
              <h2 className="font-heading text-xl font-bold text-[var(--text-primary)]">
                About This Event
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                {event.description}
              </p>
            </SpotlightCard>

            <div className="grid gap-5 sm:grid-cols-2">
              {event.eligibility && (
                <SpotlightCard className="rounded-2xl p-5">
                  <h3 className="font-heading text-lg font-bold text-[var(--text-primary)]">
                    Eligibility
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-[var(--text-secondary)]">
                    {event.eligibility}
                  </p>
                </SpotlightCard>
              )}
              {event.prizes && (
                <SpotlightCard className="rounded-2xl p-5">
                  <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-[#FFB347]">
                    <Trophy className="h-4 w-4" /> Prizes &amp; Recognition
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-[var(--text-secondary)]">
                    {event.prizes}
                  </p>
                </SpotlightCard>
              )}
              {event.rules && (
                <SpotlightCard className="rounded-2xl p-5">
                  <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--text-primary)]">
                    <ShieldAlert className="h-4 w-4 text-[#FF6B2C]" /> Rules
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-[var(--text-secondary)]">
                    {event.rules}
                  </p>
                </SpotlightCard>
              )}
              {event.guidelines && (
                <SpotlightCard className="rounded-2xl p-5">
                  <h3 className="font-heading text-lg font-bold text-[var(--text-primary)]">
                    Guidelines
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-[var(--text-secondary)]">
                    {event.guidelines}
                  </p>
                </SpotlightCard>
              )}
            </div>

            {event.organizers && (
              <SpotlightCard className="rounded-2xl p-5">
                <h3 className="font-heading text-lg font-bold text-[var(--text-primary)]">
                  Organizers
                </h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{event.organizers}</p>
              </SpotlightCard>
            )}

            {faqs.length > 0 && (
              <SpotlightCard className="rounded-2xl p-6">
                <h2 className="font-heading text-xl font-bold text-[var(--text-primary)]">
                  Frequently Asked Questions
                </h2>
                <div className="mt-4 space-y-4">
                  {faqs.map((faq, i) => (
                    <div
                      key={i}
                      className="border-b border-[var(--border-subtle)] pb-3 last:border-0 last:pb-0"
                    >
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {faq.question}
                      </p>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            )}
          </div>

          {/* Registration Sidebar */}
          <aside id="register" className="lg:col-span-4">
            <div className="sticky top-20">
              <EventRegistrationBox
                eventId={event.id}
                eventSlug={event.slug}
                registrationOpen={event.registrationOpen}
                allowTeam={event.allowTeam}
                minTeamSize={event.minTeamSize}
                maxTeamSize={event.maxTeamSize}
                deadlinePassed={deadlinePassed}
                isFull={isFull}
                user={
                  user
                    ? {
                        id: user.id,
                        email: user.email,
                        fullName: user.profile?.fullName || user.email,
                        department: user.profile?.department || null,
                        academicYear: user.profile?.academicYear || null,
                        rollNumber: user.profile?.rollNumber || null,
                        phone: user.profile?.phone || null,
                      }
                    : null
                }
                existingRegistration={existingRegistration}
              />
            </div>
          </aside>
        </div>
      </div>
    </PublicShell>
  );
}
