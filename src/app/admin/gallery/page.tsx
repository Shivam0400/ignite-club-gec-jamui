"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/Providers";

interface AlbumRow {
  id: string;
  title: string;
  category: string;
  coverUrl: string | null;
  images: Array<{ id: string; imageUrl: string; caption: string | null }>;
}

export default function AdminGalleryPage() {
  const { toast } = useToast();
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Events");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");

  const load = () => {
    fetch("/api/gallery?all=true")
      .then((r) => r.json())
      .then((d) => setAlbums(d.albums || []));
  };

  useEffect(() => {
    load();
  }, []);

  const uploadFile = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Upload Failed", description: data.error });
      return null;
    }
    return data.url as string;
  };

  const createAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category, description, coverUrl, published: true }),
    });
    if (res.ok) {
      toast({ type: "success", title: "Gallery Album Created" });
      setTitle("");
      setDescription("");
      setCoverUrl("");
      load();
    }
  };

  const addImageToAlbum = async (albumId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file);
    if (!url) return;
    const caption = window.prompt("Optional caption:") || "";
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ADD_IMAGE", albumId, imageUrl: url, caption }),
    });
    if (res.ok) {
      toast({ type: "success", title: "Photo Added to Album" });
      load();
    }
  };

  const deleteAlbum = async (id: string) => {
    const res = await fetch(`/api/gallery?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ type: "success", title: "Album Deleted" });
      load();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Gallery Management</h1>
        <p className="text-sm text-[#A1AFC0]">Organize event photography albums, captions, and uploads.</p>
      </div>

      <form onSubmit={createAlbum} className="ignite-card space-y-4 rounded-2xl p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Album Title *"
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
          >
            <option>Events</option>
            <option>Workshops</option>
            <option>Hackathons</option>
            <option>Team</option>
            <option>Project Demos</option>
          </select>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#263548] bg-[#192536] px-3.5 py-2 text-xs text-white">
            <Upload className="h-4 w-4" /> {coverUrl ? "Cover Uploaded" : "Upload Cover"}
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const u = await uploadFile(f);
                  if (u) setCoverUrl(u);
                }
              }}
              className="hidden"
            />
          </label>
        </div>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Album description..."
          className="w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2 text-sm text-white"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-5 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Create Album
        </button>
      </form>

      <div className="grid gap-5 md:grid-cols-2">
        {albums.map((a) => (
          <div key={a.id} className="ignite-card rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-[10px] text-[#FFB347]">{a.category}</span>
                <h3 className="font-heading text-lg font-bold text-white">{a.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => deleteAlbum(a.id)}
                className="rounded-lg border border-[#EF4444]/40 p-1.5 text-[#EF4444]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#A1AFC0]">{a.images.length} photos</span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#192536] px-3 py-1.5 text-xs font-semibold text-white">
                <Upload className="h-3.5 w-3.5" /> Add Photo
                <input type="file" accept="image/*" onChange={(e) => addImageToAlbum(a.id, e)} className="hidden" />
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
