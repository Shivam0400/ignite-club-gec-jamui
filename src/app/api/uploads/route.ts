import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getRequestClientInfo,
  requireAuth,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const ALLOWED_EXTENSIONS: Record<string, { mime: string; maxBytes: number }> = {
  ".jpg": { mime: "image/jpeg", maxBytes: 4 * 1024 * 1024 },
  ".jpeg": { mime: "image/jpeg", maxBytes: 4 * 1024 * 1024 },
  ".png": { mime: "image/png", maxBytes: 4 * 1024 * 1024 },
  ".webp": { mime: "image/webp", maxBytes: 4 * 1024 * 1024 },
  ".pdf": { mime: "application/pdf", maxBytes: 4 * 1024 * 1024 },
};

function matchesMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 4) return false;
  if (ext === ".jpg" || ext === ".jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === ".png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === ".webp") {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === ".pdf") {
    return buf.subarray(0, 4).toString("ascii") === "%PDF";
  }
  return false;
}

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const user = await requireAuth();
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    const rule = ALLOWED_EXTENSIONS[ext];
    if (!rule) {
      return NextResponse.json(
        { error: "Unsupported file type. Allowed: JPG, PNG, WEBP, PDF." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > rule.maxBytes) {
      return NextResponse.json(
        { error: `File size exceeds limit (${Math.round(rule.maxBytes / 1024 / 1024)}MB).` },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesMagicBytes(buffer, ext)) {
      return NextResponse.json(
        { error: "File contents do not match its extension." },
        { status: 400 }
      );
    }

    const safeName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;

    // Persist directly in DB so uploads survive serverless deploys & read-only filesystems (Vercel)
    await prisma.uploadedAsset.create({
      data: {
        filename: safeName,
        mimeType: rule.mime,
        size: file.size,
        dataBase64: buffer.toString("base64"),
        uploadedById: user.id,
      },
    });

    // Optional local-dev disk mirror (ignored cleanly on read-only serverless hosts)
    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadDir, { recursive: true });
      await fs.writeFile(path.join(uploadDir, safeName), buffer);
    } catch {
      // Serverless / read-only filesystem: DB record is already persisted and served via /api/uploads/[filename]
    }

    const url = `/api/uploads/${safeName}`;
    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "FILE_UPLOADED",
      entityType: "Upload",
      entityId: safeName,
      metadata: { ext, size: file.size, url },
      ipAddress,
    });

    return NextResponse.json({ url, size: file.size, mime: rule.mime }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Upload error:", err);
    return NextResponse.json({ error: "File upload failed." }, { status: 500 });
  }
}
