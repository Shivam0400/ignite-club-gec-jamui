"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImageIcon, X, ChevronLeft, ChevronRight } from "lucide-react";

const GALLERY_CATEGORIES = ["ALL", "Events", "Workshops", "Hackathons", "Team", "Project Demos"];

interface AlbumItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  coverUrl: string | null;
  images: Array<{ id: string; imageUrl: string; caption: string | null }>;
}

export function GalleryClient({ albums }: { albums: AlbumItem[] }) {
  const [category, setCategory] = useState("ALL");
  const [lightbox, setLightbox] = useState<{
    images: Array<{ imageUrl: string; caption: string | null }>;
    index: number;
    title: string;
  } | null>(null);

  const filtered = useMemo(
    () => albums.filter((a) => category === "ALL" || a.category === category),
    [albums, category]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-xl px-4 py-2 font-mono text-xs transition ${
              category === cat
                ? "bg-[#FF6B2C] text-white"
                : "border border-[#263548] bg-[#121C2A] text-[#A1AFC0] hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="ignite-card rounded-2xl p-12 text-center">
          <ImageIcon className="mx-auto h-10 w-10 text-[#FF6B2C]" />
          <p className="mt-3 font-heading text-lg font-semibold text-[#F8FAFC]">
            No albums in this category yet
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((album) => {
            const items =
              album.images.length > 0
                ? album.images
                : album.coverUrl
                ? [{ id: album.id, imageUrl: album.coverUrl, caption: album.title }]
                : [];
            return (
              <div key={album.id} className="ignite-card overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() =>
                    items.length > 0 &&
                    setLightbox({ images: items, index: 0, title: album.title })
                  }
                  className="group relative block h-56 w-full overflow-hidden bg-[#0D1420]"
                >
                  {album.coverUrl || items[0]?.imageUrl ? (
                    <img
                      src={album.coverUrl || items[0].imageUrl}
                      alt={album.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageIcon className="h-10 w-10 text-[#A1AFC0]" />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-full bg-[#080B12]/80 px-3 py-1 font-mono text-[11px] text-[#FFB347]">
                    {album.category}
                  </span>
                </button>
                <div className="p-5">
                  <h2 className="font-heading text-lg font-semibold text-[#F8FAFC]">
                    {album.title}
                  </h2>
                  {album.description && (
                    <p className="mt-1.5 text-xs text-[#A1AFC0]">{album.description}</p>
                  )}
                  <p className="mt-3 font-mono text-[11px] text-[#FF6B2C]">
                    {items.length} {items.length === 1 ? "Photo" : "Photos"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 rounded-full bg-[#192536] p-2.5 text-white hover:bg-[#FF6B2C]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative max-w-4xl w-full text-center">
              <img
                src={lightbox.images[lightbox.index].imageUrl}
                alt={lightbox.images[lightbox.index].caption || lightbox.title}
                className="mx-auto max-h-[76vh] rounded-2xl border border-[#263548] object-contain"
              />
              <p className="mt-3 text-sm text-[#F8FAFC]">
                {lightbox.images[lightbox.index].caption || lightbox.title}
              </p>
              {lightbox.images.length > 1 && (
                <div className="mt-4 flex justify-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((lb) =>
                        lb
                          ? { ...lb, index: (lb.index - 1 + lb.images.length) % lb.images.length }
                          : null
                      )
                    }
                    className="rounded-xl border border-[#263548] bg-[#121C2A] p-2 text-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <span className="self-center font-mono text-xs text-[#A1AFC0]">
                    {lightbox.index + 1} / {lightbox.images.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((lb) =>
                        lb ? { ...lb, index: (lb.index + 1) % lb.images.length } : null
                      )
                    }
                    className="rounded-xl border border-[#263548] bg-[#121C2A] p-2 text-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
