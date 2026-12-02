"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  XCircle,
} from "lucide-react";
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

interface CreatedCredentials {
  email: string;
  password: string;
  role: string;
  fullName: string;
  updatedExisting: boolean;
}

function generateStrongPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const digits = "23456789";
  const symbols = "@#$%&*!";
  const pick = (chars: string) => chars[Math.floor(Math.random() * chars.length)];
  const raw = [
    pick(upper),
    pick(upper),
    pick(lower),
    pick(lower),
    pick(lower),
    pick(digits),
    pick(digits),
    pick(symbols),
    pick(upper),
    pick(lower),
    pick(digits),
    pick(symbols),
  ];
  for (let i = raw.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [raw[i], raw[j]] = [raw[j], raw[i]];
  }
  return raw.join("");
}

export default function AdminAdministratorsPage() {
  const { toast } = useToast();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [error, setError] = useState("");

  // Direct creation form state
  const [fullName, setFullName] = useState("");
  const [directEmail, setDirectEmail] = useState("");
  const [directPassword, setDirectPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [directRole, setDirectRole] = useState("ADMIN");
  const [updateExisting, setUpdateExisting] = useState(false);
  const [creatingDirect, setCreatingDirect] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<CreatedCredentials | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  // Email invite form state
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("ADMIN");
  const [sendingInvite, setSendingInvite] = useState(false);

  // Inline password reset / role update state
  const [resettingUserId, setResettingUserId] = useState<string | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState("");
  const [savingUserId, setSavingUserId] = useState<string | null>(null);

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
      })
      .catch(() => setError("Failed to load administrators"));
  };

  useEffect(() => {
    load();
  }, []);

  const createDirectAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingDirect(true);
    try {
      const res = await fetch("/api/admin/administrators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "direct",
          fullName: fullName.trim(),
          email: directEmail.trim(),
          password: directPassword,
          roleName: directRole,
          updateExisting,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Could Not Grant Access", description: data.error });
        return;
      }
      setCreatedCredentials({
        email: data.admin.email,
        password: directPassword,
        role: data.admin.role.name,
        fullName: data.admin.profile?.fullName || data.admin.email,
        updatedExisting: Boolean(data.updatedExisting),
      });
      toast({
        type: "success",
        title: data.updatedExisting ? "Administrator Credentials Updated" : "Admin Account Created",
        description: `${data.admin.email} can now sign in immediately at /login.`,
      });
      setFullName("");
      setDirectEmail("");
      setDirectPassword("");
      setUpdateExisting(false);
      load();
    } finally {
      setCreatingDirect(false);
    }
  };

  const copyCredentials = async () => {
    if (!createdCredentials) return;
    const loginUrl =
      typeof window !== "undefined" ? `${window.location.origin}/login` : "/login";
    const text = [
      `IGNITE Club Admin Access (${createdCredentials.role})`,
      `Login URL: ${loginUrl}`,
      `Email: ${createdCredentials.email}`,
      `Password: ${createdCredentials.password}`,
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 2500);
  };

  const sendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingInvite(true);
    try {
      const res = await fetch("/api/admin/administrators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "invite", email: inviteEmail, roleName: inviteRole }),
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
      setInviteEmail("");
      load();
    } finally {
      setSendingInvite(false);
    }
  };

  const updateAdminUser = async (
    userId: string,
    payload: { roleName?: string; password?: string; status?: "ACTIVE" | "SUSPENDED" }
  ) => {
    setSavingUserId(userId);
    try {
      const res = await fetch("/api/admin/administrators", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Update Failed", description: data.error });
        return;
      }
      toast({
        type: "success",
        title: payload.password ? "Password Updated" : "Administrator Updated",
        description: `${data.admin.email} (${data.admin.role.name})`,
      });
      if (payload.password) {
        setResettingUserId(null);
        setNewPasswordValue("");
      }
      load();
    } finally {
      setSavingUserId(null);
    }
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
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[var(--text-primary)]">
          Administrator Management
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Exclusive to SUPER_ADMIN: create direct email/password admin accounts, reset admin credentials, or issue role-scoped invitations.
        </p>
      </div>

      {/* Direct Admin Creation (Email + Password set by Super Admin) */}
      <form onSubmit={createDirectAdmin} className="ignite-card space-y-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--text-primary)]">
              <KeyRound className="h-5 w-5 text-[#06B6D4]" />
              Grant Direct Admin Access (Email &amp; Password)
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Set their email ID and password yourself — they can immediately sign in at{" "}
              <code className="rounded bg-[var(--bg-primary)] px-1.5 py-0.5 font-mono text-[11px] text-[#22D3EE]">
                /login
              </code>{" "}
              with admin access.
            </p>
          </div>
          <span className="rounded-full border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#22D3EE]">
            Instant Login
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block font-mono text-[11px] text-[var(--text-secondary)]">
              FULL NAME
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Rahul Kumar"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[#06B6D4] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] text-[var(--text-secondary)]">
              EMAIL ID *
            </label>
            <input
              required
              type="email"
              value={directEmail}
              onChange={(e) => setDirectEmail(e.target.value)}
              placeholder="admin@gecjamui.ac.in"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[#06B6D4] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="font-mono text-[11px] text-[var(--text-secondary)]">
                PASSWORD *
              </label>
              <button
                type="button"
                onClick={() => {
                  setDirectPassword(generateStrongPassword());
                  setShowPassword(true);
                }}
                className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#22D3EE] hover:underline"
              >
                <RefreshCw className="h-3 w-3" /> Generate
              </button>
            </div>
            <div className="relative">
              <input
                required
                type={showPassword ? "text" : "password"}
                value={directPassword}
                onChange={(e) => setDirectPassword(e.target.value)}
                placeholder="Min 8 chars, Aa1@"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] py-2.5 pl-3.5 pr-10 text-sm text-[var(--text-primary)] focus:border-[#06B6D4] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] text-[var(--text-secondary)]">
              ADMIN ROLE *
            </label>
            <select
              value={directRole}
              onChange={(e) => setDirectRole(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[#06B6D4] focus:outline-none"
            >
              <option value="ADMIN">ADMIN (Full Content &amp; Members)</option>
              <option value="FACULTY_COORDINATOR">FACULTY_COORDINATOR (View &amp; Review)</option>
              <option value="TEAM_LEADER">TEAM_LEADER (Events, Projects, Teams)</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN (Full System Access)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={updateExisting}
              onChange={(e) => setUpdateExisting(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--border-subtle)] accent-[#06B6D4]"
            />
            If this email already has a student/member account, upgrade role &amp; set this password
          </label>

          <button
            type="submit"
            disabled={creatingDirect}
            className="btn-ignite-primary px-5 py-2.5 text-xs font-semibold disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {creatingDirect ? "Creating Access..." : "Create Admin Access"}
          </button>
        </div>

        {createdCredentials && (
          <div className="rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold text-[#22C55E]">
                  {createdCredentials.updatedExisting
                    ? "ADMIN CREDENTIALS UPDATED — READY TO SIGN IN"
                    : "NEW ADMIN ACCOUNT READY — SHARE THESE DETAILS"}
                </p>
                <p className="mt-1 text-xs text-[var(--text-primary)]">
                  <strong>Email:</strong> {createdCredentials.email} &nbsp;|&nbsp;{" "}
                  <strong>Password:</strong>{" "}
                  <code className="rounded bg-[var(--bg-primary)] px-1.5 py-0.5 font-mono">
                    {createdCredentials.password}
                  </code>{" "}
                  &nbsp;|&nbsp; <strong>Role:</strong> {createdCredentials.role}
                </p>
              </div>
              <button
                type="button"
                onClick={copyCredentials}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#22C55E]/40 bg-[var(--bg-primary)] px-3 py-1.5 font-mono text-xs font-semibold text-[#22C55E] transition hover:bg-[#22C55E]/15"
              >
                {copiedCreds ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCreds ? "Copied!" : "Copy Login Details"}
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Optional Email Invitation Form */}
      <form onSubmit={sendInvite} className="ignite-card flex flex-col gap-3 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="sm:w-56">
          <p className="font-heading text-sm font-bold text-[var(--text-primary)]">
            Or Send Invite Link
          </p>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Let staff choose their own password
          </p>
        </div>
        <input
          required
          type="email"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="staff@gecjamui.ac.in"
          className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
        />
        <select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
        >
          <option value="ADMIN">ADMIN</option>
          <option value="FACULTY_COORDINATOR">FACULTY_COORDINATOR</option>
          <option value="TEAM_LEADER">TEAM_LEADER</option>
          <option value="SUPER_ADMIN">SUPER_ADMIN</option>
        </select>
        <button
          type="submit"
          disabled={sendingInvite}
          className="btn-ignite-secondary px-5 py-2.5 text-xs font-semibold disabled:opacity-60"
        >
          <UserPlus className="h-4 w-4" /> Send Admin Invite
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active Administrators */}
        <div className="ignite-card rounded-2xl p-6">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--text-primary)]">
            <ShieldCheck className="h-5 w-5 text-[#FF6B2C]" /> Active Administrators ({admins.length})
          </h2>
          <div className="mt-4 space-y-3">
            {admins.map((a) => (
              <div
                key={a.id}
                className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {a.profile?.fullName || a.email}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      {a.email} &bull;{" "}
                      <span
                        className={
                          a.status === "ACTIVE" ? "text-[#22C55E]" : "text-[#EF4444]"
                        }
                      >
                        {a.status}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Role for ${a.email}`}
                      value={a.role.name}
                      disabled={savingUserId === a.id}
                      onChange={(e) => updateAdminUser(a.id, { roleName: e.target.value })}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-[11px] text-[#FFB347]"
                    >
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      <option value="ADMIN">ADMIN</option>
                      <option value="FACULTY_COORDINATOR">FACULTY_COORDINATOR</option>
                      <option value="TEAM_LEADER">TEAM_LEADER</option>
                      <option value="MEMBER">Demote to MEMBER</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setResettingUserId((cur) => (cur === a.id ? null : a.id));
                        setNewPasswordValue("");
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-[11px] text-[#22D3EE] hover:border-[#06B6D4]/50"
                    >
                      <KeyRound className="h-3 w-3" /> Set Password
                    </button>
                    <button
                      type="button"
                      disabled={savingUserId === a.id}
                      onClick={() =>
                        updateAdminUser(a.id, {
                          status: a.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                        })
                      }
                      className={`rounded-lg px-2.5 py-1 font-mono text-[11px] ${
                        a.status === "ACTIVE"
                          ? "bg-[#EF4444]/15 text-[#EF4444]"
                          : "bg-[#22C55E]/15 text-[#22C55E]"
                      }`}
                    >
                      {a.status === "ACTIVE" ? "Suspend" : "Activate"}
                    </button>
                  </div>
                </div>

                {resettingUserId === a.id && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                    <input
                      type="text"
                      value={newPasswordValue}
                      onChange={(e) => setNewPasswordValue(e.target.value)}
                      placeholder="New password (Min 8 chars, Aa1@)"
                      className="min-w-[200px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => setNewPasswordValue(generateStrongPassword())}
                      className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 font-mono text-[11px] text-[#22D3EE]"
                    >
                      Generate
                    </button>
                    <button
                      type="button"
                      disabled={!newPasswordValue || savingUserId === a.id}
                      onClick={() =>
                        updateAdminUser(a.id, { password: newPasswordValue })
                      }
                      className="rounded-lg bg-[#06B6D4] px-3 py-1.5 font-mono text-[11px] font-semibold text-white disabled:opacity-50"
                    >
                      Save Password
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Invitations */}
        <div className="ignite-card rounded-2xl p-6">
          <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
            Administrator Invitations
          </h2>
          <div className="mt-4 space-y-3">
            {invitations.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No invitations sent yet.</p>
            ) : (
              invitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{inv.email}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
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
