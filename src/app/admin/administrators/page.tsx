"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, UserPlus, XCircle } from "lucide-react";
import { useToast } from "@/components/Providers";
import { formatDate } from "@/lib/utils";

interface AdminUser {
  id: string;
  email: string;
  status: string;
  role: { name: string; displayName: string };
  profile: { fullName: string; department: string | null } | null;
}

interface InvitationRow {
  id: string;
  email: string;
  status: string;
  expiresAt: string;
  role: { name: string; displayName: string };
}

export default function AdminAdministratorsPage() {
  const { toast } = useToast();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [roleName, setRoleName] = useState("ADMIN");

  const load = () => {
    fetch("/api/admin/administrators")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          setError(d.error || "Forbidden");
          return;
        }
        setAdmins(d.admins || []);
        setInvitations(d.invitations || []);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const sendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/administrators", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, roleName }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Invitation Failed", description: data.error });
      return;
    }
    toast({
      type: "success",
      title: "Administrator Invitation Created",
      description: data.emailSent
        ? "Email delivered."
        : "Saved in database (configure RESEND_API_KEY to send invitation emails).",
    });
    setEmail("");
    load();
  };

  const revokeInvite = async (invitationId: string) => {
    const res = await fetch("/api/admin/administrators", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invitationId }),
    });
    if (res.ok) {
      toast({ type: "success", title: "Invitation Revoked" });
      load();
    }
  };

  if (error) {
    return (
      <div className="ignite-card rounded-2xl border-[#EF4444]/40 p-8 text-center text-sm text-[#EF4444]">
        {error} — Only SUPER_ADMIN can manage club administrators.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Administrator Management</h1>
        <p className="text-sm text-[#A1AFC0]">
          Exclusive to SUPER_ADMIN: manage privileged staff and issue role-scoped invitations.
        </p>
      </div>

      <form onSubmit={sendInvite} className="ignite-card flex flex-col gap-3 rounded-2xl p-6 sm:flex-row">
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="staff@gecjamui.ac.in"
          className="flex-1 rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
        />
        <select
          value={roleName}
          onChange={(e) => setRoleName(e.target.value)}
          className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
        >
          <option value="ADMIN">ADMIN</option>
          <option value="FACULTY_COORDINATOR">FACULTY_COORDINATOR</option>
          <option value="TEAM_LEADER">TEAM_LEADER</option>
          <option value="SUPER_ADMIN">SUPER_ADMIN</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-semibold text-white"
        >
          <UserPlus className="h-4 w-4" /> Send Admin Invite
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="ignite-card rounded-2xl p-6">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-white">
            <ShieldCheck className="h-5 w-5 text-[#FF6B2C]" /> Active Administrators
          </h2>
          <div className="mt-4 space-y-3">
            {admins.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-[#263548] bg-[#080B12] p-3.5 text-xs">
                <div>
                  <p className="font-semibold text-white">{a.profile?.fullName || a.email}</p>
                  <p className="text-[#A1AFC0]">{a.email}</p>
                </div>
                <span className="rounded bg-[#FF6B2C]/15 px-2.5 py-1 font-mono text-[10px] text-[#FFB347]">
                  {a.role.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="ignite-card rounded-2xl p-6">
          <h2 className="font-heading text-lg font-bold text-white">Administrator Invitations</h2>
          <div className="mt-4 space-y-3">
            {invitations.length === 0 ? (
              <p className="text-xs text-[#A1AFC0]">No invitations sent yet.</p>
            ) : (
              invitations.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between rounded-xl border border-[#263548] bg-[#080B12] p-3.5 text-xs">
                  <div>
                    <p className="font-semibold text-white">{inv.email}</p>
                    <p className="text-[11px] text-[#A1AFC0]">
                      {inv.role.name} &bull; {inv.status} &bull; Expires {formatDate(inv.expiresAt)}
                    </p>
                  </div>
                  {inv.status === "PENDING" && (
                    <button
                      type="button"
                      onClick={() => revokeInvite(inv.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#EF4444]/15 px-2.5 py-1 text-[#EF4444]"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Revoke
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
