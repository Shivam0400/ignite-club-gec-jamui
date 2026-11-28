import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, MapPin, Trophy, Users, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PublicShell } from "@/components/PublicShell";
import { EventRegistrationBox } from "@/components/EventRegistrationBox";
import { formatDate, safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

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

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A1AFC0] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Events
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          {/* Main Details */}
          <div className="space-y-8 lg:col-span-8">
            <div className="ignite-card overflow-hidden rounded-2xl">
              <div className="relative h-56 bg-gradient-to-br from-[#192536] via-[#121C2A] to-[#080B12] p-8">
                {event.bannerUrl && (
                  <img
                    src={event.bannerUrl}
                    alt={event.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                )}
                <div className="relative flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#FF6B2C]/40 bg-[#080B12]/80 px-3 py-1 font-mono text-xs text-[#FFB347]">
                    {event.category.name}
                  </span>
                  <span className="rounded-full bg-[#080B12]/80 px-3 py-1 font-mono text-xs text-white">
                    {event.mode}
                  </span>
                  <span className="rounded-full bg-[#080B12]/80 px-3 py-1 font-mono text-xs text-[#22C55E]">
                    {event.status}
                  </span>
                </div>
                <h1 className="relative mt-5 font-heading text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
                  {event.title}
                </h1>
              </div>

              <div className="grid gap-4 border-t border-[#263548] bg-[#0D1420]/60 p-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="font-mono text-[11px] text-[#A1AFC0]">START DATE</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Calendar className="h-3.5 w-3.5 text-[#FF6B2C]" />
                    {formatDate(event.startDate, true)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-[#A1AFC0]">VENUE</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
                    <MapPin className="h-3.5 w-3.5 text-[#FFB347]" />
                    {event.venue}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-[#A1AFC0]">DEADLINE</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Clock className="h-3.5 w-3.5 text-[#FF6B2C]" />
                    {formatDate(event.registrationDeadline)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-[#A1AFC0]">PARTICIPANTS</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Users className="h-3.5 w-3.5 text-[#22C55E]" />
                    {event._count.registrations}
                    {event.maxParticipants ? ` / ${event.maxParticipants}` : ""}
                  </p>
                </div>
              </div>
            </div>

            <section className="ignite-card rounded-2xl p-6 sm:p-8">
              <h2 className="font-heading text-xl font-bold text-[#F8FAFC]">About This Event</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#A1AFC0]">
                {event.description}
              </p>
            </section>

            <div className="grid gap-6 sm:grid-cols-2">
              {event.eligibility && (
                <div className="ignite-card rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-semibold text-[#F8FAFC]">Eligibility</h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-[#A1AFC0]">{event.eligibility}</p>
                </div>
              )}
              {event.prizes && (
                <div className="ignite-card rounded-2xl p-6">
                  <h3 className="flex items-center gap-2 font-heading text-lg font-semibold text-[#FFB347]">
                    <Trophy className="h-4 w-4" /> Prizes &amp; Recognition
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-[#A1AFC0]">{event.prizes}</p>
                </div>
              )}
              {event.rules && (
                <div className="ignite-card rounded-2xl p-6">
                  <h3 className="flex items-center gap-2 font-heading text-lg font-semibold text-[#F8FAFC]">
                    <ShieldAlert className="h-4 w-4 text-[#FF6B2C]" /> Rules
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-[#A1AFC0]">{event.rules}</p>
                </div>
              )}
              {event.guidelines && (
                <div className="ignite-card rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-semibold text-[#F8FAFC]">Guidelines</h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-[#A1AFC0]">{event.guidelines}</p>
                </div>
              )}
            </div>

            {event.organizers && (
              <div className="ignite-card rounded-2xl p-6">
                <h3 className="font-heading text-lg font-semibold text-[#F8FAFC]">Organizers</h3>
                <p className="mt-2 text-sm text-[#A1AFC0]">{event.organizers}</p>
              </div>
            )}

            {faqs.length > 0 && (
              <section className="ignite-card rounded-2xl p-6">
                <h2 className="font-heading text-xl font-bold text-[#F8FAFC]">
                  Frequently Asked Questions
                </h2>
                <div className="mt-4 space-y-4">
                  {faqs.map((faq, i) => (
                    <div key={i} className="border-b border-[#263548] pb-3 last:border-0 last:pb-0">
                      <p className="text-sm font-semibold text-[#F8FAFC]">{faq.question}</p>
                      <p className="mt-1 text-sm text-[#A1AFC0]">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Registration Sidebar */}
          <aside id="register" className="lg:col-span-4">
            <div className="sticky top-24">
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
