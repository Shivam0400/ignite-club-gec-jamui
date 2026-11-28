"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Download, XCircle } from "lucide-react";
import { useToast } from "@/components/Providers";
import { formatDate } from "@/lib/utils";

interface RegistrationItem {
  id: string;
  registrationUid: string;
  registrationType: string;
  teamName: string | null;
  participantName: string;
  status: string;
  checkedIn: boolean;
  createdAt: string;
  event: {
    id: string;
    title: string;
    slug: string;
    startDate: string;
    venue: string;
    status: string;
    category: { name: string };
  };
}

export default function MemberEventsPage() {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch("/api/member/dashboard")
      .then((r) => r.json())
      .then((d) => setRegistrations(d.registrations || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (id: string) => {
    const res = await fetch(`/api/registrations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Cancellation Failed", description: data.error });
      return;
    }
    toast({ type: "success", title: "Registration Cancelled" });
    load();
  };

  const downloadPass = (reg: RegistrationItem) => {
    const text = [
      "IGNITE TECHNICAL & INNOVATION CLUB — GEC JAMUI",
      "OFFICIAL EVENT REGISTRATION CONFIRMATION",
      "----------------------------------------------",
      `Registration ID : ${reg.registrationUid}`,
      `Event           : ${reg.event.title}`,
      `Category        : ${reg.event.category.name}`,
      `Date            : ${formatDate(reg.event.startDate, true)}`,
      `Venue           : ${reg.event.venue}`,
      `Participant     : ${reg.participantName}`,
      `Type            : ${reg.registrationType}${reg.teamName ? ` (${reg.teamName})` : ""}`,
      `Status          : ${reg.status}`,
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${reg.registrationUid}-confirmation.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-[#121C2A]" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">My Event Registrations</h1>
          <p className="text-sm text-[#A1AFC0]">View registration passes, history, and updates.</p>
        </div>
        <Link
          href="/events"
          className="rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white"
        >
          Browse Events
        </Link>
      </div>

      {registrations.length === 0 ? (
        <div className="ignite-card rounded-2xl p-10 text-center">
          <Calendar className="mx-auto h-10 w-10 text-[#FF6B2C]" />
          <p className="mt-3 text-sm text-[#A1AFC0]">You have not registered for any events yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {registrations.map((reg) => (
            <div
              key={reg.id}
              className="ignite-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#FF6B2C]/15 px-2 py-0.5 font-mono text-[11px] text-[#FFB347]">
                    {reg.registrationUid}
                  </span>
                  <span className="rounded bg-[#192536] px-2 py-0.5 font-mono text-[11px] text-white">
                    {reg.status}
                  </span>
                </div>
                <Link
                  href={`/events/${reg.event.slug}`}
                  className="mt-2 block font-heading text-lg font-bold text-white hover:text-[#FF6B2C]"
                >
                  {reg.event.title}
                </Link>
                <p className="mt-1 text-xs text-[#A1AFC0]">
                  {formatDate(reg.event.startDate, true)} &bull; {reg.event.venue}
                  {reg.teamName ? ` • Team: ${reg.teamName}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => downloadPass(reg)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#263548] bg-[#192536] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF6B2C]/50"
                >
                  <Download className="h-3.5 w-3.5" /> Confirmation
                </button>
                {reg.status !== "CANCELLED" && new Date() < new Date(reg.event.startDate) && (
                  <button
                    type="button"
                    onClick={() => handleCancel(reg.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2 text-xs font-semibold text-[#EF4444]"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
