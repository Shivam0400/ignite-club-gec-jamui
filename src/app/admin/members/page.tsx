"use client";

import React, { useEffect, useState } from "react";
import { Award, Search, Trophy } from "lucide-react";
import { useToast } from "@/components/Providers";

interface MemberRow {
  id: string;
  email: string;
  status: string;
  role: { id: string; name: string; displayName: string };
  profile: {
    fullName: string;
    department: string | null;
    academicYear: string | null;
    rollNumber: string | null;
  } | null;
}

export default function AdminMembersPage() {
  const { toast } = useToast();
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [q, setQ] = useState("");
  const [awardUserId, setAwardUserId] = useState("");
  const [awardTitle, setAwardTitle] = useState("");
  const [awardPoints, setAwardPoints] = useState(50);
  const [awardCategory, setAwardCategory] = useState("CODING");

  const load = () => {
    fetch(`/api/admin/members?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => setMembers(d.members || []));
  };

  useEffect(() => {
    load();
  }, [q]);

  const updateMember = async (userId: string, body: Record<string, unknown>) => {
    const res = await fetch("/api/admin/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...body }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Update Denied", description: data.error });
      return;
    }
    toast({ type: "success", title: "Member Updated" });
    load();
  };

  const awardPointsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/leaderboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "AWARD_POINTS",
        userId: awardUserId,
        category: awardCategory,
        title: awardTitle,
        points: Number(awardPoints),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Failed", description: data.error });
      return;
    }
    toast({ type: "success", title: "Leaderboard Points Awarded" });
    setAwardTitle("");
    setAwardUserId("");
  };

  const issueQuickCert = async (userId: string, fullName: string) => {
    const title = window.prompt(`Certificate title for ${fullName}:`, "Active Contributor Certificate");
    if (!title) return;
    const res = await fetch("/api/admin/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, title }),
    });
    if (res.ok) {
      toast({ type: "success", title: "Certificate Issued" });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Members Management</h1>
          <p className="text-sm text-[#A1AFC0]">
            Approve registrations, manage statuses, award points, and issue certificates.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A1AFC0]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, roll no..."
            className="w-full rounded-xl border border-[#263548] bg-[#121C2A] py-2 pr-3 pl-9 text-xs text-white"
          />
        </div>
      </div>

      {/* Award Leaderboard Points */}
      <form onSubmit={awardPointsSubmit} className="ignite-card grid gap-3 rounded-2xl p-5 sm:grid-cols-5">
        <select
          required
          value={awardUserId}
          onChange={(e) => setAwardUserId(e.target.value)}
          className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-xs text-white"
        >
          <option value="">Select Member to Award...</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.profile?.fullName || m.email}
            </option>
          ))}
        </select>
        <select
          value={awardCategory}
          onChange={(e) => setAwardCategory(e.target.value)}
          className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-xs text-white"
        >
          <option value="CODING">Coding</option>
          <option value="HACKATHON">Hackathon</option>
          <option value="EVENT">Event</option>
          <option value="PROJECT">Project</option>
          <option value="CLUB_ACTIVITY">Club Activity</option>
        </select>
        <input
          required
          value={awardTitle}
          onChange={(e) => setAwardTitle(e.target.value)}
          placeholder="Achievement reason"
          className="rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-xs text-white sm:col-span-2"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            value={awardPoints}
            onChange={(e) => setAwardPoints(Number(e.target.value))}
            className="w-20 rounded-xl border border-[#263548] bg-[#080B12] px-2.5 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#FF6B2C] px-3 py-2 text-xs font-semibold text-white"
          >
            <Trophy className="h-3.5 w-3.5" /> Award
          </button>
        </div>
      </form>

      <div className="ignite-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#263548] bg-[#0D1420] font-mono text-[#A1AFC0]">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Department / Roll</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263548]">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-[#192536]/30">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{m.profile?.fullName || m.email}</p>
                    <p className="text-[11px] text-[#A1AFC0]">{m.email}</p>
                  </td>
                  <td className="px-4 py-3 text-[#A1AFC0]">
                    {m.profile?.department || "-"} &bull; {m.profile?.rollNumber || "-"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={m.role.name}
                      onChange={(e) => updateMember(m.id, { roleName: e.target.value })}
                      className="rounded-lg border border-[#263548] bg-[#080B12] px-2 py-1 font-mono text-[11px] text-[#FFB347]"
                    >
                      <option value="MEMBER">MEMBER</option>
                      <option value="TEAM_LEADER">TEAM_LEADER</option>
                      <option value="FACULTY_COORDINATOR">FACULTY_COORDINATOR</option>
                      <option value="ADMIN">ADMIN</option>
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={m.status}
                      onChange={(e) => updateMember(m.id, { status: e.target.value })}
                      className="rounded-lg border border-[#263548] bg-[#080B12] px-2 py-1 font-mono text-[11px] text-white"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="PENDING">PENDING</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => issueQuickCert(m.id, m.profile?.fullName || m.email)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#263548] bg-[#192536] px-2.5 py-1 text-[11px] text-white hover:border-[#FF6B2C]/50"
                    >
                      <Award className="h-3.5 w-3.5 text-[#FFB347]" /> Certificate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
