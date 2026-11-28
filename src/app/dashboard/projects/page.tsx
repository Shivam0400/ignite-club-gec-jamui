"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Plus, Edit3, Trash2 } from "lucide-react";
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

interface ProjectRow {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  thumbnailUrl: string | null;
  techStack: string;
  githubUrl: string | null;
  liveDemoUrl: string | null;
  documentationUrl: string | null;
  status: string;
  reviewFeedback: string | null;
}

export default function MemberProjectsPage() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [techStackInput, setTechStackInput] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [liveDemoUrl, setLiveDemoUrl] = useState("");
  const [documentationUrl, setDocumentationUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");

  const load = () => {
    fetch("/api/projects?scope=mine")
      .then((r) => r.json())
      .then((d) => setProjects(d.projects || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Web Development");
    setShortDescription("");
    setFullDescription("");
    setTechStackInput("");
    setGithubUrl("");
    setLiveDemoUrl("");
    setDocumentationUrl("");
    setThumbnailUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const techStack = techStackInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const url = editingId ? `/api/projects/${editingId}` : "/api/projects";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          shortDescription,
          fullDescription,
          techStack,
          githubUrl,
          liveDemoUrl,
          documentationUrl,
          thumbnailUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Submission Failed", description: data.error });
        return;
      }
      toast({
        type: "success",
        title: editingId ? "Project Updated" : "Project Submitted for Review",
      });
      resetForm();
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (p: ProjectRow) => {
    setEditingId(p.id);
    setTitle(p.title);
    setCategory(p.category);
    setShortDescription(p.shortDescription);
    setFullDescription(p.fullDescription);
    setTechStackInput(safeJsonParse<string[]>(p.techStack, []).join(", "));
    setGithubUrl(p.githubUrl || "");
    setLiveDemoUrl(p.liveDemoUrl || "");
    setDocumentationUrl(p.documentationUrl || "");
    setThumbnailUrl(p.thumbnailUrl || "");
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ type: "success", title: "Project Deleted" });
      load();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">My Project Submissions</h1>
        <p className="text-sm text-[#A1AFC0]">
          Submit original engineering projects for review and showcase publication.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="ignite-card space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-white">
            {editingId ? "Edit Project Submission" : "Submit New Project"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs text-[#A1AFC0] hover:text-white">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A1AFC0]">Project Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs text-[#A1AFC0]">Short Description *</label>
          <input
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Concise one-line summary"
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-xs text-[#A1AFC0]">Full Architecture &amp; Description *</label>
          <textarea
            required
            rows={4}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A1AFC0]">Tech Stack (comma-separated) *</label>
            <input
              required
              value={techStackInput}
              onChange={(e) => setTechStackInput(e.target.value)}
              placeholder="Next.js, Prisma, PostgreSQL"
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">GitHub Repository URL</label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Live Demo URL</label>
            <input
              type="url"
              value={liveDemoUrl}
              onChange={(e) => setLiveDemoUrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#A1AFC0]">Documentation URL</label>
            <input
              type="url"
              value={documentationUrl}
              onChange={(e) => setDocumentationUrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-6 py-2.5 text-sm font-semibold text-white"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          {editingId ? "Update Submission" : "Submit Project"}
        </button>
      </form>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-[#121C2A]" />
      ) : (
        <div className="grid gap-4">
          {projects.map((p) => (
            <div key={p.id} className="ignite-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#FF6B2C]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#FFB347]">
                      {p.category}
                    </span>
                    <span className="rounded bg-[#192536] px-2.5 py-0.5 font-mono text-[11px] text-white">
                      {p.status}
                    </span>
                  </div>
                  <h3 className="mt-2 font-heading text-lg font-bold text-white">{p.title}</h3>
                  <p className="mt-1 text-xs text-[#A1AFC0]">{p.shortDescription}</p>
                  {p.reviewFeedback && (
                    <p className="mt-2 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-2 text-xs text-[#FFB347]">
                      Reviewer Feedback: {p.reviewFeedback}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  {["PENDING", "CHANGES_REQUESTED"].includes(p.status) && (
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#263548] bg-[#192536] px-3 py-1.5 text-xs text-white"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1.5 text-xs text-[#EF4444]"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
