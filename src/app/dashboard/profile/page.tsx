"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Upload, Save } from "lucide-react";
import { useToast } from "@/components/Providers";

export default function MemberProfilePage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [personalEmail, setPersonalEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [bio, setBio] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setEmail(d.user.email);
          setPersonalEmail(d.user.personalEmail || "");
          const p = d.user.profile;
          if (p) {
            setFullName(p.fullName || "");
            setDepartment(p.department || "");
            setAcademicYear(p.academicYear || "");
            setRollNumber(p.rollNumber || "");
            setBio(p.bio || "");
            setSkillsInput((p.skills || []).join(", "));
            setGithubUrl(p.githubUrl || "");
            setLinkedinUrl(p.linkedinUrl || "");
            setPortfolioUrl(p.portfolioUrl || "");
            setPhone(p.phone || "");
            setAvatarUrl(p.avatarUrl || "");
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Upload Failed", description: data.error });
        return;
      }
      setAvatarUrl(data.url);
      toast({ type: "success", title: "Profile Image Uploaded" });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skills = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/member/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          personalEmail,
          department,
          academicYear,
          rollNumber,
          bio,
          skills,
          githubUrl,
          linkedinUrl,
          portfolioUrl,
          phone,
          avatarUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Update Failed", description: data.error });
        return;
      }
      toast({ type: "success", title: "Profile Saved" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-[#121C2A]" />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Member Profile</h1>
        <p className="text-sm text-[#A1AFC0]">
          Manage your developer identity, academic details, skills, and social links.
        </p>
      </div>

      <form onSubmit={handleSave} className="ignite-card space-y-6 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-[#FF6B2C]/50 bg-[#192536]">
            {avatarUrl ? (
              <img src={avatarUrl} alt={fullName} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-heading text-xl font-bold text-[#FFB347]">
                {fullName.slice(0, 2).toUpperCase() || "IG"}
              </div>
            )}
          </div>
          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-4 py-2 text-xs font-semibold text-white hover:border-[#FF6B2C]/50">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Upload Profile Picture
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleAvatarUpload} className="hidden" />
            </label>
            <p className="mt-1.5 font-mono text-[11px] text-[#A1AFC0]">
              Primary Email: {email}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A1AFC0]">Full Name *</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Personal Email</label>
            <input
              type="email"
              value={personalEmail}
              onChange={(e) => setPersonalEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Department</label>
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Academic Year</label>
            <input
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Roll Number</label>
            <input
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-[#A1AFC0]">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-xs text-[#A1AFC0]">Skills (comma-separated)</label>
          <input
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs text-[#A1AFC0]">GitHub URL</label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">LinkedIn URL</label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Portfolio URL</label>
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#ff7d45] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </form>
    </div>
  );
}
