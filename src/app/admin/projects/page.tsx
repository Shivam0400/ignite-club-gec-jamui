"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Pencil, Plus, Save, Star, Trash2, Upload, X, XCircle } from "lucide-react";
import { useToast } from "@/components/Providers";
import { safeJsonParse } from "@/lib/utils";

const PROJECT_CATEGORIES = [
  "Web Development",
  "App Development",
  "AI/ML",
  "Data Science",
  "Cybersecurity",
  "IoT",
  "Open Source",
  "Other Innovations",
];

interface AdminProjectRow {
  id: string;
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  techStack: string;
  contributors: string;
  thumbnailUrl: string | null;
  githubUrl: string | null;
  liveDemoUrl: string | null;
  documentationUrl: string | null;
  status: string;
  published: boolean;
  featured: boolean;
  author: { email: string; profile: { fullName: string } | null };
}

export default function AdminProjectsPage() {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [projects, setProjects] = useState<AdminProjectRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("AI/ML");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [techStackInput, setTechStackInput] = useState("");
  const [developerName, setDeveloperName] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [liveDemoUrl, setLiveDemoUrl] = useState("");
  const [documentationUrl, setDocumentationUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");

  const load = () => {
    fetch("/api/projects?scope=admin")
      .then((r) => r.json())
      .then((d) => setProjects(d.projects || []));
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("AI/ML");
    setShortDescription("");
    setFullDescription("");
    setTechStackInput("");
    setDeveloperName("");
    setGithubUrl("");
    setLiveDemoUrl("");
    setDocumentationUrl("");
    setThumbnailUrl("");
  };

  const startEdit = (p: AdminProjectRow) => {
    setEditingId(p.id);
    setTitle(p.title);
    setCategory(p.category);
    setShortDescription(p.shortDescription);
    setFullDescription(p.fullDescription);
    setTechStackInput(safeJsonParse<string[]>(p.techStack, []).join(", "));
    const devs = safeJsonParse<Array<{ name: string; role?: string }>>(p.contributors, []);
    setDeveloperName(devs[0]?.name || p.author.profile?.fullName || "");
    setGithubUrl(p.githubUrl || "");
    setLiveDemoUrl(p.liveDemoUrl || "");
    setDocumentationUrl(p.documentationUrl || "");
    setThumbnailUrl(p.thumbnailUrl || "");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const uploadThumb = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setThumbnailUrl(data.url);
      toast({ type: "success", title: "Thumbnail Uploaded" });
    } else {
      toast({ type: "error", title: "Upload Failed", description: data.error });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const techStack = techStackInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const contributors = developerName.trim()
        ? [{ name: developerName.trim(), role: "Developer" }]
        : [];

      if (editingId) {
        const res = await fetch(`/api/projects/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            category,
            shortDescription,
            fullDescription,
            techStack,
            contributors,
            githubUrl,
            liveDemoUrl,
            documentationUrl,
            thumbnailUrl,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast({ type: "error", title: "Update Failed", description: data.error });
          return;
        }
        toast({ type: "success", title: "Project Updated" });
      } else {
        const createRes = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            category,
            shortDescription,
            fullDescription,
            techStack,
            contributors,
            githubUrl,
            liveDemoUrl,
            documentationUrl,
            thumbnailUrl,
          }),
        });
        const created = await createRes.json();
        if (!createRes.ok) {
          toast({ type: "error", title: "Create Failed", description: created.error });
          return;
        }
        await fetch(`/api/projects/${created.project.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "APPROVED", published: true, featured: true }),
        });
        toast({ type: "success", title: "Project Published & Featured" });
      }
      resetForm();
      load();
    } finally {
      setSaving(false);
    }
  };

  const reviewProject = async (id: string, body: Record<string, unknown>) => {
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      toast({ type: "success", title: "Project Review Saved" });
      load();
    }
  };

  const removeProject = async (id: string) => {
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      toast({ type: "success", title: "Project Removed" });
      load();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Projects Management</h1>
        <p className="text-sm text-[#A1AFC0]">
          Add, edit, review, approve, and feature student projects on the public showcase.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSave} className="ignite-card space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-white">
            {editingId ? "Edit Project Details" : "Add & Publish Project"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-[#263548] bg-[#192536] px-3 py-1.5 text-xs text-[#A1AFC0] hover:text-white"
            >
              <X className="h-3.5 w-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project Title *"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          >
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            value={developerName}
            onChange={(e) => setDeveloperName(e.target.value)}
            placeholder="Developer Name (e.g. Shivam)"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
        </div>

        <input
          required
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Short Description *"
          className="w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
        />

        <textarea
          required
          rows={4}
          value={fullDescription}
          onChange={(e) => setFullDescription(e.target.value)}
          placeholder="Full Architecture & Details *"
          className="w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            value={techStackInput}
            onChange={(e) => setTechStackInput(e.target.value)}
            placeholder="Tech Stack (comma-separated, e.g. Next.js, TypeScript) *"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
          <input
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="GitHub Repository URL (optional)"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
          <input
            type="url"
            value={liveDemoUrl}
            onChange={(e) => setLiveDemoUrl(e.target.value)}
            placeholder="Live Demo URL (optional)"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
          <input
            type="url"
            value={documentationUrl}
            onChange={(e) => setDocumentationUrl(e.target.value)}
            placeholder="Documentation URL (optional)"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-3.5 py-2 text-xs text-white">
            <Upload className="h-4 w-4" /> {thumbnailUrl ? "Change Thumbnail" : "Upload Thumbnail"}
            <input type="file" accept="image/*" onChange={uploadThumb} className="hidden" />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-semibold text-white"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editingId ? (
              <Save className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {editingId ? "Save Project Changes" : "Publish Project"}
          </button>
        </div>
      </form>

      {projects.length === 0 ? (
        <div className="ignite-card rounded-2xl p-10 text-center text-sm text-[#A1AFC0]">
          No project submissions found yet.
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((p) => {
            const devs = safeJsonParse<Array<{ name: string }>>(p.contributors, []);
            const devName = devs[0]?.name || p.author.profile?.fullName || p.author.email;
            return (
              <div key={p.id} className="ignite-card rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#FF6B2C]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#FFB347]">
                        {p.category}
                      </span>
                      <span className="rounded bg-[#192536] px-2.5 py-0.5 font-mono text-[10px] text-white">
                        {p.status}
                      </span>
                    </div>
                    <h2 className="mt-2 font-heading text-lg font-bold text-white">{p.title}</h2>
                    <p className="mt-1 text-xs text-[#A1AFC0]">{p.shortDescription}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#A1AFC0]">
                      Developer: {devName}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#263548] bg-[#192536] px-3 py-1.5 text-xs font-semibold text-[#FFB347]"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewProject(p.id, { status: "APPROVED", published: true })}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#22C55E]/15 px-3 py-1.5 text-xs font-semibold text-[#22C55E]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const feedback = window.prompt("Enter feedback for requested changes:");
                        if (feedback !== null) {
                          reviewProject(p.id, { status: "CHANGES_REQUESTED", reviewFeedback: feedback, published: false });
                        }
                      }}
                      className="rounded-lg bg-[#F59E0B]/15 px-3 py-1.5 text-xs font-semibold text-[#FFB347]"
                    >
                      Request Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewProject(p.id, { status: "REJECTED", published: false })}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#EF4444]/15 px-3 py-1.5 text-xs font-semibold text-[#EF4444]"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewProject(p.id, { featured: !p.featured })}
                      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs ${
                        p.featured ? "border-[#FFB347] text-[#FFB347]" : "border-[#263548] text-[#A1AFC0]"
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" /> {p.featured ? "Featured" : "Feature"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProject(p.id)}
                      className="rounded-lg border border-[#EF4444]/40 p-1.5 text-[#EF4444]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
