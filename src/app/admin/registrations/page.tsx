"use client";

import React, { useEffect, useState } from "react";
import { Check, Download, X } from "lucide-react";
import { useToast } from "@/components/Providers";
import { formatDate } from "@/lib/utils";

interface RegRow {
  id: string;
  registrationUid: string;
  registrationType: string;
  teamName: string | null;
  participantName: string;
  participantEmail: string;
  department: string | null;
  rollNumber: string | null;
  status: string;
  checkedIn: boolean;
  createdAt: string;
  event: { id: string; title: string };
}

export default function AdminRegistrationsPage() {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<RegRow[]>([]);
  const [events, setEvents] = useState<Array<{ id: string; title: string }>>([]);
  const [eventFilter, setEventFilter] = useState("ALL");

  const load = () => {
    fetch(`/api/admin/registrations?eventId=${eventFilter}`)
      .then((r) => r.json())
      .then((d) => setRegistrations(d.registrations || []));
  };

  useEffect(() => {
    fetch("/api/events?all=true")
      .then((r) => r.json())
      .then((d) => setEvents(d.events || []));
  }, []);

  useEffect(() => {
    load();
  }, [eventFilter]);

  const updateReg = async (id: string, body: Record<string, unknown>) => {
    const res = await fetch(`/api/registrations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      toast({ type: "success", title: "Registration Updated" });
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Event Registrations</h1>
          <p className="text-sm text-[#A1AFC0]">
            Approve participants, track check-ins, and export rosters to CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="rounded-xl border border-[#263548] bg-[#121C2A] px-3.5 py-2 text-xs text-white"
          >
            <option value="ALL">All Events</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>

          {eventFilter !== "ALL" && (
            <a
              href={`/api/admin/events/${eventFilter}/export`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </a>
          )}
        </div>
      </div>

      <div className="ignite-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#263548] bg-[#0D1420] font-mono text-[#A1AFC0]">
              <tr>
                <th className="px-4 py-3">Pass ID</th>
                <th className="px-4 py-3">Participant</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Check-In</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263548]">
              {registrations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#A1AFC0]">
                    No registrations found.
                  </td>
                </tr>
              ) : (
                registrations.map((r) => (
                  <tr key={r.id} className="hover:bg-[#192536]/30">
                    <td className="px-4 py-3 font-mono text-[#FFB347]">{r.registrationUid}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{r.participantName}</p>
                      <p className="text-[11px] text-[#A1AFC0]">
                        {r.participantEmail} {r.teamName ? `• Team: ${r.teamName}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#F8FAFC]">
                      {r.event.title}
                      <p className="text-[10px] text-[#A1AFC0]">{formatDate(r.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3 font-mono">{r.status}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => updateReg(r.id, { checkedIn: !r.checkedIn })}
                        className={`rounded-md px-2.5 py-1 font-mono text-[10px] ${
                          r.checkedIn
                            ? "bg-[#22C55E]/20 text-[#22C55E]"
                            : "bg-[#192536] text-[#A1AFC0]"
                        }`}
                      >
                        {r.checkedIn ? "Checked In" : "Mark Check-In"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateReg(r.id, { status: "CONFIRMED" })}
                          title="Approve"
                          className="rounded-md bg-[#22C55E]/15 p-1.5 text-[#22C55E]"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateReg(r.id, { status: "REJECTED" })}
                          title="Reject"
                          className="rounded-md bg-[#EF4444]/15 p-1.5 text-[#EF4444]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
