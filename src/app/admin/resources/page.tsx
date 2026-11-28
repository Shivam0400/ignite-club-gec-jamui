"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/Providers";

interface ResourceRow {
  id: string;
  title: string;
  difficulty: string;
  resourceType: string;
  published: boolean;
  category: { name: string };
}

export default function AdminResourcesPage() {
  const { toast } = useToast();
  const [resources, setResources] = useState<ResourceRow[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [difficulty, setDifficulty] = useState("BEGINNER");
  const [resourceType, setResourceType] = useState("ROADMAP");
  const [authorName, setAuthorName] = useState("IGNITE Technical Wing");
  const [docsUrl, setDocsUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  const load = () => {
    fetch("/api/learning?all=true")
      .then((r) => r.json())
      .then((d) => {
        setResources(d.resources || []);
        setCategories(d.categories || []);
        if (!categoryId && d.categories?.[0]?.id) setCategoryId(d.categories[0].id);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const uploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setFileUrl(data.url);
      toast({ type: "success", title: "PDF Uploaded" });
    } else {
      toast({ type: "error", title: "Upload Failed", description: data.error });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/learning", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        categoryId,
        difficulty,
        resourceType,
        authorName,
        docsUrl,
        videoUrl,
        fileUrl,
        published: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Failed", description: data.error });
      return;
    }
    toast({ type: "success", title: "Resource Added" });
    setTitle("");
    setDescription("");
    setFileUrl("");
    load();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/learning/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ type: "success", title: "Resource Deleted" });
      load();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Learning Hub Management</h1>
        <p className="text-sm text-[#A1AFC0]">
          Publish roadmaps, tutorials, PDFs, video links, and practice guides.
        </p>
      </div>

      <form onSubmit={handleCreate} className="ignite-card space-y-4 rounded-2xl p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Resource Title *"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          >
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
          <select
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value)}
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          >
            <option value="ROADMAP">Roadmap</option>
            <option value="TUTORIAL">Tutorial</option>
            <option value="PROJECT_IDEA">Project Idea</option>
            <option value="PRACTICE">Practice</option>
            <option value="COURSE">Recommended Course</option>
            <option value="DOCUMENT">Document</option>
          </select>
          <input
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Video URL (optional)"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
          <input
            value={docsUrl}
            onChange={(e) => setDocsUrl(e.target.value)}
            placeholder="Docs URL (optional)"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
        </div>
        <textarea
          required
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Resource summary..."
          className="w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Author"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-xs text-white"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-3.5 py-2 text-xs text-white">
            <Upload className="h-4 w-4" /> {fileUrl ? "PDF Attached" : "Upload PDF"}
            <input type="file" accept="application/pdf" onChange={uploadPdf} className="hidden" />
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Add Resource
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {resources.map((r) => (
          <div key={r.id} className="ignite-card flex items-center justify-between rounded-2xl p-4">
            <div>
              <span className="font-mono text-[10px] text-[#FFB347]">
                {r.category.name} &bull; {r.difficulty} &bull; {r.resourceType}
              </span>
              <h3 className="mt-1 font-heading text-base font-semibold text-white">{r.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(r.id)}
              className="rounded-lg border border-[#EF4444]/40 p-2 text-[#EF4444]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
