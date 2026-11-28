"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/components/Providers";

interface Props {
  eventId: string;
  eventSlug: string;
  registrationOpen: boolean;
  allowTeam: boolean;
  minTeamSize: number;
  maxTeamSize: number;
  deadlinePassed: boolean;
  isFull: boolean;
  user: {
    id: string;
    email: string;
    fullName: string;
    department: string | null;
    academicYear: string | null;
    rollNumber: string | null;
    phone: string | null;
  } | null;
  existingRegistration: {
    id: string;
    registrationUid: string;
    status: string;
    registrationType: string;
    teamName: string | null;
  } | null;
}

export function EventRegistrationBox({
  eventSlug,
  registrationOpen,
  allowTeam,
  minTeamSize,
  maxTeamSize,
  deadlinePassed,
  isFull,
  user,
  existingRegistration,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();

  const [regType, setRegType] = useState<"INDIVIDUAL" | "TEAM">("INDIVIDUAL");
  const [teamName, setTeamName] = useState("");
  const [teamMembers, setTeamMembers] = useState<
    Array<{ name: string; email: string; rollNumber: string; department: string }>
  >([]);
  const [participantName, setParticipantName] = useState(user?.fullName || "");
  const [participantEmail, setParticipantEmail] = useState(user?.email || "");
  const [department, setDepartment] = useState(user?.department || "");
  const [academicYear, setAcademicYear] = useState(user?.academicYear || "");
  const [rollNumber, setRollNumber] = useState(user?.rollNumber || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  if (existingRegistration && existingRegistration.status !== "CANCELLED") {
    return (
      <div className="ignite-card rounded-2xl border-[#22C55E]/40 p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#22C55E]" />
          <div>
            <h3 className="font-heading text-lg font-bold text-[#F8FAFC]">You are Registered</h3>
            <p className="mt-1 font-mono text-xs text-[#FFB347]">
              Pass ID: {existingRegistration.registrationUid}
            </p>
            <p className="mt-1 text-xs text-[#A1AFC0]">
              Status: <span className="font-semibold text-white">{existingRegistration.status}</span>
              {existingRegistration.teamName ? ` • Team: ${existingRegistration.teamName}` : ""}
            </p>
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <Link
            href="/dashboard/events"
            className="flex-1 rounded-xl bg-[#192536] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-[#263548]"
          >
            Manage in Member Portal
          </Link>
        </div>
      </div>
    );
  }

  if (!registrationOpen || deadlinePassed || isFull) {
    return (
      <div className="ignite-card rounded-2xl p-6 text-center">
        <h3 className="font-heading text-lg font-semibold text-[#F8FAFC]">Registration Closed</h3>
        <p className="mt-2 text-xs text-[#A1AFC0]">
          {isFull
            ? "Maximum participant capacity has been reached."
            : deadlinePassed
            ? "The registration deadline has passed."
            : "Registrations are currently closed by organizers."}
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="ignite-card rounded-2xl p-6">
        <h3 className="font-heading text-lg font-bold text-[#F8FAFC]">Register for this Event</h3>
        <p className="mt-2 text-sm text-[#A1AFC0]">
          Sign in with your IGNITE member account to register and receive your unique pass ID.
        </p>
        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            href={`/login?next=/events/${eventSlug}`}
            className="rounded-xl bg-[#FF6B2C] px-4 py-2.5 text-center text-sm font-semibold text-white"
          >
            Sign In to Register
          </Link>
          <Link
            href="/register"
            className="rounded-xl border border-[#263548] bg-[#192536] px-4 py-2.5 text-center text-sm font-semibold text-[#F8FAFC]"
          >
            Create Member Account
          </Link>
        </div>
      </div>
    );
  }

  const addTeammate = () => {
    if (1 + teamMembers.length >= maxTeamSize) return;
    setTeamMembers((prev) => [...prev, { name: "", email: "", rollNumber: "", department: "" }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/events/${eventSlug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationType: regType,
          teamName: regType === "TEAM" ? teamName : "",
          teamMembers: regType === "TEAM" ? teamMembers : [],
          participantName,
          participantEmail,
          department,
          academicYear,
          rollNumber,
          phone,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Registration Failed", description: data.error });
        return;
      }
      toast({
        type: "success",
        title: "Registration Confirmed",
        description: `Registration ID: ${data.registration.registrationUid}`,
      });
      router.refresh();
    } catch {
      toast({ type: "error", title: "Network Error", description: "Unable to complete registration." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ignite-card space-y-4 rounded-2xl p-6">
      <h3 className="font-heading text-lg font-bold text-[#F8FAFC]">Event Registration</h3>

      {allowTeam && (
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#080B12] p-1">
          <button
            type="button"
            onClick={() => setRegType("INDIVIDUAL")}
            className={`rounded-lg py-2 font-mono text-xs font-semibold ${
              regType === "INDIVIDUAL" ? "bg-[#FF6B2C] text-white" : "text-[#A1AFC0]"
            }`}
          >
            Individual
          </button>
          <button
            type="button"
            onClick={() => setRegType("TEAM")}
            className={`rounded-lg py-2 font-mono text-xs font-semibold ${
              regType === "TEAM" ? "bg-[#FF6B2C] text-white" : "text-[#A1AFC0]"
            }`}
          >
            Team ({minTeamSize}-{maxTeamSize})
          </button>
        </div>
      )}

      {regType === "TEAM" && (
        <div className="space-y-3 rounded-xl border border-[#263548] bg-[#080B12]/70 p-3">
          <div>
            <label className="text-xs text-[#A1AFC0]">Team Name *</label>
            <input
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. Jamui Builders"
              className="mt-1 w-full rounded-lg border border-[#263548] bg-[#121C2A] px-3 py-2 text-xs text-white focus:border-[#FF6B2C] focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-[#FFB347]">
              Additional Teammates ({teamMembers.length}/{maxTeamSize - 1})
            </span>
            {1 + teamMembers.length < maxTeamSize && (
              <button
                type="button"
                onClick={addTeammate}
                className="inline-flex items-center gap-1 rounded-md bg-[#192536] px-2 py-1 text-[11px] text-white hover:bg-[#263548]"
              >
                <Plus className="h-3 w-3" /> Add Member
              </button>
            )}
          </div>
          {teamMembers.map((tm, idx) => (
            <div key={idx} className="space-y-2 rounded-lg border border-[#263548] p-2.5">
              <div className="flex items-center justify-between text-[11px] text-[#A1AFC0]">
                <span>Teammate #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setTeamMembers((p) => p.filter((_, i) => i !== idx))}
                  className="text-[#EF4444]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                required
                placeholder="Full Name"
                value={tm.name}
                onChange={(e) => {
                  const v = e.target.value;
                  setTeamMembers((p) => p.map((m, i) => (i === idx ? { ...m, name: v } : m)));
                }}
                className="w-full rounded-md border border-[#263548] bg-[#121C2A] px-2.5 py-1.5 text-xs text-white"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={tm.email}
                onChange={(e) => {
                  const v = e.target.value;
                  setTeamMembers((p) => p.map((m, i) => (i === idx ? { ...m, email: v } : m)));
                }}
                className="w-full rounded-md border border-[#263548] bg-[#121C2A] px-2.5 py-1.5 text-xs text-white"
              />
            </div>
          ))}
        </div>
      )}

      <div>
        <label className="text-xs text-[#A1AFC0]">
          {regType === "TEAM" ? "Team Leader Name *" : "Participant Name *"}
        </label>
        <input
          required
          value={participantName}
          onChange={(e) => setParticipantName(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
        />
      </div>

      <div>
        <label className="text-xs text-[#A1AFC0]">Email *</label>
        <input
          required
          type="email"
          value={participantEmail}
          onChange={(e) => setParticipantEmail(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-[#A1AFC0]">Department</label>
          <input
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="CSE / ECE / ..."
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-xs text-white"
          />
        </div>
        <div>
          <label className="text-xs text-[#A1AFC0]">Roll Number</label>
          <input
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-xs text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-[#A1AFC0]">Year</label>
          <input
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            placeholder="2nd Year"
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-xs text-white"
          />
        </div>
        <div>
          <label className="text-xs text-[#A1AFC0]">Phone</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91..."
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-xs text-white"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-[#A1AFC0]">Notes (Optional)</label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-xs text-white"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#ff7d45] disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Confirm Registration
      </button>
    </form>
  );
}
