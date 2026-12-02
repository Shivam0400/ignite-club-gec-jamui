import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getCurrentUser,
  getRequestClientInfo,
  requirePermission,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { invalidatePublicCache } from "@/lib/public-cache";
import { slugify } from "@/lib/utils";

const albumSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  category: z.enum(["Events", "Workshops", "Hackathons", "Team", "Project Demos"]),
  coverUrl: z.string().trim().optional().or(z.literal("")),
  eventId: z.string().optional().or(z.literal("")),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

const imageSchema = z.object({
  albumId: z.string().min(1),
  imageUrl: z.string().trim().min(1),
  caption: z.string().trim().max(300).optional().or(z.literal("")),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const includeAll = searchParams.get("all") === "true";
  const user = includeAll ? await getCurrentUser() : null;
  const canManage =
    includeAll && user && (user.role === "SUPER_ADMIN" || user.permissions.includes("gallery.manage"));

  const albums = await prisma.galleryAlbum.findMany({
    where: {
      ...(canManage ? {} : { published: true }),
      ...(category && category !== "ALL" ? { category } : {}),
    },
    include: {
      event: { select: { id: true, title: true, slug: true } },
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ albums });
}

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("gallery.manage");
    const body = await req.json().catch(() => null);

    if (body?.action === "ADD_IMAGE") {
      const parsedImg = imageSchema.safeParse(body);
      if (!parsedImg.success) {
        return NextResponse.json({ error: "Invalid image data" }, { status: 400 });
      }
      const image = await prisma.galleryImage.create({
        data: {
          albumId: parsedImg.data.albumId,
          imageUrl: parsedImg.data.imageUrl,
          caption: parsedImg.data.caption || null,
        },
      });
      return NextResponse.json({ image }, { status: 201 });
    }

    const parsed = albumSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid album data" }, { status: 400 });
    }

    const baseSlug = slugify(parsed.data.title) || `album-${Date.now()}`;
    const existing = await prisma.galleryAlbum.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const album = await prisma.galleryAlbum.create({
      data: {
        title: parsed.data.title,
        slug,
        description: parsed.data.description || null,
        category: parsed.data.category,
        coverUrl: parsed.data.coverUrl || null,
        eventId: parsed.data.eventId || null,
        featured: parsed.data.featured,
        published: parsed.data.published,
      },
      include: { images: true },
    });

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "GALLERY_ALBUM_CREATED",
      entityType: "GalleryAlbum",
      entityId: album.id,
      ipAddress,
    });

    invalidatePublicCache();

    return NextResponse.json({ album }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to save gallery item" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    await requirePermission("gallery.manage");
    const body = await req.json().catch(() => null);

    if (body?.action === "UPDATE_IMAGE" && body.id) {
      const image = await prisma.galleryImage.update({
        where: { id: body.id },
        data: { caption: body.caption ?? null },
      });
      invalidatePublicCache();
      return NextResponse.json({ image });
    }

    if (!body?.id) {
      return NextResponse.json({ error: "Missing album id" }, { status: 400 });
    }

    const album = await prisma.galleryAlbum.update({
      where: { id: body.id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.coverUrl !== undefined ? { coverUrl: body.coverUrl || null } : {}),
        ...(body.featured !== undefined ? { featured: Boolean(body.featured) } : {}),
        ...(body.published !== undefined ? { published: Boolean(body.published) } : {}),
      },
    });
    invalidatePublicCache();
    return NextResponse.json({ album });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update gallery" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    await requirePermission("gallery.manage");
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type") || "album";
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    if (type === "image") {
      await prisma.galleryImage.delete({ where: { id } });
    } else {
      await prisma.galleryAlbum.delete({ where: { id } });
    }
    invalidatePublicCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete gallery item" }, { status: 500 });
  }
}
