"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Lock, Bell } from "lucide-react";
import { useToast } from "@/components/Providers";

export default function MemberSettingsPage() {
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  const [prefs, setPrefs] = useState({
    inAppEvents: true,
    inAppProjects: true,
    inAppAnnouncements: true,
    emailNotifications: true,
  });

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => {
        if (d.preferences) {
          setPrefs({
            inAppEvents: d.preferences.inAppEvents,
            inAppProjects: d.preferences.inAppProjects,
            inAppAnnouncements: d.preferences.inAppAnnouncements,
            emailNotifications: d.preferences.emailNotifications,
          });
        }
      });
  }, []);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPwd(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Password Update Failed", description: data.error });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({ type: "success", title: "Password Updated", description: "Active sessions refreshed." });
    } finally {
      setSavingPwd(false);
    }
  };

  const togglePref = async (key: keyof typeof prefs) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_PREFS", preferences: updated }),
    });
    if (res.ok) {
      toast({ type: "success", title: "Notification Preferences Saved" });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Account Settings</h1>
        <p className="text-sm text-[#A1AFC0]">Security credentials and notification preferences.</p>
      </div>

      <form onSubmit={handlePasswordChange} className="ignite-card space-y-4 rounded-2xl p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-white">
          <Lock className="h-4 w-4 text-[#FF6B2C]" /> Change Password
        </h2>
        <div>
          <label className="text-xs text-[#A1AFC0]">Current Password</label>
          <input
            required
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A1AFC0]">New Password</label>
            <input
              required
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Confirm New Password</label>
            <input
              required
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={savingPwd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-semibold text-white"
        >
          {savingPwd && <Loader2 className="h-4 w-4 animate-spin" />}
          Update Password
        </button>
      </form>

      <div className="ignite-card space-y-4 rounded-2xl p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-white">
          <Bell className="h-4 w-4 text-[#FFB347]" /> Notification Preferences
        </h2>
        {(
          [
            ["inAppEvents", "Event registration confirmations and reminders"],
            ["inAppProjects", "Project submission review updates"],
            ["inAppAnnouncements", "Club announcements and urgent notices"],
            ["emailNotifications", "Email notifications (requires configured email provider)"],
          ] as const
        ).map(([key, label]) => (
          <label
            key={key}
            className="flex cursor-pointer items-center justify-between rounded-xl border border-[#263548] bg-[#080B12] p-3.5 text-sm text-[#F8FAFC]"
          >
            <span>{label}</span>
            <input
              type="checkbox"
              checked={prefs[key]}
              onChange={() => togglePref(key)}
              className="h-4 w-4 accent-[#FF6B2C]"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
