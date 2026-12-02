"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { useToast } from "@/components/Providers";
import { uploadMediaFile } from "@/lib/client-upload";
import { safeJsonParse } from "@/lib/utils";

interface TeamMemberItem {
  id: string;
  teamId: string;
  name: string;
  designation: string;
  department: string | null;
  academicYear: string | null;
  bio: string | null;
  photoUrl: string | null;
  skills: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
}

interface TeamGroup {
  id: string;
  name: string;
  members: TeamMemberItem[];
}

export default function AdminTeamPage() {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [teams, setTeams] = useState<TeamGroup[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [teamId, setTeamId] = useState("");
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [bio, setBio] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [featured, setFeatured] = useState(true);
  const [published, setPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);

  const load = () => {
    fetch("/api/team?all=true")
      .then((r) => r.json())
      .then((d) => {
        setTeams(d.teams || []);
        if (!teamId && d.teams?.[0]?.id) setTeamId(d.teams[0].id);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = (defaultTeamId?: string) => {
    setEditingId(null);
    setTeamId(defaultTeamId || teams[0]?.id || "");
    setName("");
    setDesignation("");
    setDepartment("");
    setAcademicYear("");
    setBio("");
    setSkillsInput("");
    setGithubUrl("");
    setLinkedinUrl("");
    setPortfolioUrl("");
    setPhotoUrl("");
    setFeatured(true);
    setPublished(true);
    setSortOrder(0);
  };

  const startEdit = (member: TeamMemberItem) => {
    setEditingId(member.id);
    setTeamId(member.teamId);
    setName(member.name);
    setDesignation(member.designation);
    setDepartment(member.department || "");
    setAcademicYear(member.academicYear || "");
    setBio(member.bio || "");
    setSkillsInput(safeJsonParse<string[]>(member.skills, []).join(", "));
    setGithubUrl(member.githubUrl || "");
    setLinkedinUrl(member.linkedinUrl || "");
    setPortfolioUrl(member.portfolioUrl || "");
    setPhotoUrl(member.photoUrl || "");
    setFeatured(member.featured);
    setPublished(member.published);
    setSortOrder(member.sortOrder ?? 0);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const uploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const result = await uploadMediaFile(file);
      if (result.ok) {
        setPhotoUrl(result.url);
        toast({ type: "success", title: "Photo Uploaded", description: "Click Save/Add to apply to member." });
      } else {
        toast({ type: "error", title: "Upload Failed", description: result.error });
      }
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skills = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/team", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          teamId,
          name,
          designation,
          department,
          academicYear,
          bio,
          skills,
          githubUrl,
          linkedinUrl,
          portfolioUrl,
          photoUrl,
          featured,
          published,
          sortOrder: Number(sortOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Save Failed", description: data.error });
        return;
      }
      toast({
        type: "success",
        title: editingId ? "Team Member Updated" : "Team Member Added",
      });
      resetForm(teamId);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: string) => {
    const res = await fetch(`/api/team?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      toast({ type: "success", title: "Removed from Team" });
      load();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Team Management</h1>
        <p className="text-sm text-[#A1AFC0]">
          Organize Faculty Coordinators, Club Leads, Core Team, and Domain Wings.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="ignite-card space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-white">
            {editingId ? "Edit Team Member Details" : "Add Verified Team Member"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => resetForm()}
              className="inline-flex items-center gap-1 rounded-lg border border-[#263548] bg-[#192536] px-3 py-1.5 text-xs text-[#A1AFC0] hover:text-white"
            >
              <X className="h-3.5 w-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs text-[#A1AFC0]">Team / Wing *</label>
            <select
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Full Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name *"
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Designation *</label>
            <input
              required
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="Designation *"
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Department</label>
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. CSE"
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Academic Year</label>
            <input
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              placeholder="e.g. 3rd Year"
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Skills (comma-separated)</label>
            <input
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="Next.js, Python, Cloud"
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">GitHub URL</label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">LinkedIn URL</label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Portfolio URL</label>
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-[#A1AFC0]">Short Biography</label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Brief bio or role focus..."
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-3.5 py-2 text-xs text-white transition hover:border-[#22D3EE]/50">
            {uploadingPhoto ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#22D3EE]" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploadingPhoto ? "Uploading..." : photoUrl ? "Change Photo" : "Upload Photo"}
            <input
              type="file"
              accept="image/*"
              disabled={uploadingPhoto}
              onChange={uploadPhoto}
              className="hidden"
            />
          </label>
          {photoUrl && (
            <img
              src={photoUrl}
              alt="Preview"
              className="h-10 w-10 rounded-full border border-[#22D3EE]/60 object-cover object-top"
            />
          )}
          <label className="flex items-center gap-2 text-xs text-[#A1AFC0]">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-[#FF6B2C]"
            />
            Feature on Homepage
          </label>
          <label className="flex items-center gap-2 text-xs text-[#A1AFC0]">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="accent-[#FF6B2C]"
            />
            Published
          </label>
          <label className="flex items-center gap-2 text-xs text-[#A1AFC0]">
            Order
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-16 rounded-lg border border-[#263548] bg-[#080B12] px-2 py-1 text-xs text-white"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : editingId ? (
            <Save className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {editingId ? "Save Member Changes" : "Add Team Profile"}
        </button>
      </form>

      <div className="space-y-4">
        {teams.map((t) => (
          <div key={t.id} className="ignite-card rounded-2xl p-5">
            <h3 className="font-heading text-base font-bold text-[#FFB347]">{t.name}</h3>
            {t.members.length === 0 ? (
              <p className="mt-2 text-xs text-[#A1AFC0]">No members assigned.</p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {t.members.map((m) => (
                  <div
                    key={m.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                      editingId === m.id
                        ? "border-[#FF6B2C] bg-[#FF6B2C]/10"
                        : "border-[#263548] bg-[#080B12]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#22D3EE]/45 bg-[#192536]">
                        {m.photoUrl ? (
                          <img src={m.photoUrl} alt={m.name} className="h-full w-full object-cover object-top" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-heading text-xs font-bold text-[#FFB347]">
                            {m.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{m.name}</p>
                        <p className="truncate text-xs text-[#A1AFC0]">{m.designation}</p>
                        {(m.department || m.academicYear) && (
                          <p className="truncate text-[10px] text-[#A1AFC0]/80">
                            {[m.department, m.academicYear].filter(Boolean).join(" • ")}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(m)}
                        title="Edit member details"
                        aria-label={`Edit ${m.name}`}
                        className="rounded-lg p-1.5 text-[#FFB347] hover:bg-[#192536]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(m.id)}
                        title="Remove member"
                        aria-label={`Remove ${m.name}`}
                        className="rounded-lg p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
