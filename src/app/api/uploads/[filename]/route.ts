import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SAFE_FILENAME_RE = /^[a-zA-Z0-9._-]+$/;

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  if (!filename || !SAFE_FILENAME_RE.test(filename) || filename.includes("..")) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  try {
    const asset = await prisma.uploadedAsset.findUnique({
      where: { filename },
      select: { mimeType: true, dataBase64: true },
    });

    if (asset) {
      const buffer = Buffer.from(asset.dataBase64, "base64");
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": asset.mimeType,
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    // Fallback to local public/uploads disk if present
    const localPath = path.join(process.cwd(), "public", "uploads", filename);
    const localBuf = await fs.readFile(localPath).catch(() => null);
    if (localBuf) {
      const ext = path.extname(filename).toLowerCase();
      return new NextResponse(localBuf, {
        status: 200,
        headers: {
          "Content-Type": MIME_BY_EXT[ext] || "application/octet-stream",
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    return NextResponse.json({ error: "File not found" }, { status: 404 });
  } catch (err) {
    console.error("Serve upload error:", err);
    return NextResponse.json({ error: "Failed to load uploaded asset" }, { status: 500 });
  }
}
