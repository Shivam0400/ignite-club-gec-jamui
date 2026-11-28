"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Save, Upload } from "lucide-react";
import { useToast } from "@/components/Providers";

export default function AdminWebsiteManagementPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [siteTitle, setSiteTitle] = useState("");
  const [clubName, setClubName] = useState("");
  const [tagline, setTagline] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [collegeAddress, setCollegeAddress] = useState("");
  const [requireMemberApproval, setRequireMemberApproval] = useState(false);
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/admin/cms")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setSiteTitle(d.settings.siteTitle || "");
          setClubName(d.settings.clubName || "");
          setTagline(d.settings.tagline || "");
          setCollegeName(d.settings.collegeName || "");
          setLogoUrl(d.settings.logoUrl || "");
          setSeoDescription(d.settings.seoDescription || "");
          setContactEmail(d.settings.contactEmail || "");
          setContactPhone(d.settings.contactPhone || "");
          setCollegeAddress(d.settings.collegeAddress || "");
          setRequireMemberApproval(Boolean(d.settings.requireMemberApproval));
          setSocialLinks(d.settings.socialLinks || {});
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setLogoUrl(data.url);
      toast({ type: "success", title: "Logo Uploaded" });
    } else {
      toast({ type: "error", title: "Upload Failed", description: data.error });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "SETTINGS",
          settings: {
            siteTitle,
            clubName,
            tagline,
            collegeName,
            logoUrl,
            seoDescription,
            contactEmail,
            contactPhone,
            collegeAddress,
            requireMemberApproval,
            socialLinks,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Save Failed", description: data.error });
        return;
      }
      toast({ type: "success", title: "Global Website Settings Published" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-[#121C2A]" />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Website Management</h1>
        <p className="text-sm text-[#A1AFC0]">
          Configure global branding, official logo, SEO metadata, contact details, and social profiles.
        </p>
      </div>

      <form onSubmit={handleSave} className="ignite-card space-y-5 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <img
            src={logoUrl || "/images/ignite-logo.jpg"}
            alt="Club Logo"
            className="h-16 w-16 rounded-full border border-[#FF6B2C]/50 object-cover"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-4 py-2 text-xs font-semibold text-white">
            <Upload className="h-4 w-4" /> Replace Logo
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A1AFC0]">Website Browser Title</label>
            <input
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Official Club Name</label>
            <input
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Official Tagline</label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">College Name</label>
            <input
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Contact Email</label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Contact Phone</label>
            <input
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-[#A1AFC0]">College Address</label>
          <input
            value={collegeAddress}
            onChange={(e) => setCollegeAddress(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-xs text-[#A1AFC0]">SEO Meta Description</label>
          <textarea
            rows={2}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {["github", "linkedin", "instagram", "youtube"].map((key) => (
            <div key={key}>
              <label className="text-xs capitalize text-[#A1AFC0]">{key} URL</label>
              <input
                value={socialLinks[key] || ""}
                onChange={(e) => setSocialLinks((p) => ({ ...p, [key]: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
              />
            </div>
          ))}
        </div>

        <label className="flex items-center justify-between rounded-xl border border-[#263548] bg-[#080B12] p-4 text-sm text-white">
          <span>Require Admin Approval for New Member Registrations</span>
          <input
            type="checkbox"
            checked={requireMemberApproval}
            onChange={(e) => setRequireMemberApproval(e.target.checked)}
            className="h-4 w-4 accent-[#FF6B2C]"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-6 py-3 text-sm font-semibold text-white"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Global Settings
        </button>
      </form>
    </div>
  );
}
