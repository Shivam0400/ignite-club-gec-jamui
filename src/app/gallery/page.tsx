import type { Metadata } from "next";
import { ImageIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { GalleryClient } from "@/components/GalleryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Visual Gallery",
  description:
    "Photos from IGNITE hackathons, technical workshops, coding competitions, and student project demonstrations at GEC Jamui.",
};

export default async function GalleryPage() {
  const albums = await prisma.galleryAlbum.findMany({
    where: { published: true },
    include: {
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return (
    <PublicShell>
      <PageHeroBanner
        eyebrow="Moments & Highlights"
        title="IGNITE"
        highlight="Visual Gallery"
        description="Event highlights, hackathon sprints, technical workshops, and project demonstrations across Government Engineering College, Jamui."
        breadcrumbLabel="Gallery"
        rightSlot={
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-3 backdrop-blur-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/12 text-[#FF6B2C]">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-[var(--text-primary)]">
                {albums.length} Albums
              </p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                Campus Archive
              </p>
            </div>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <GalleryClient albums={albums} />
      </div>
    </PublicShell>
  );
}
