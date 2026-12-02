"use client";

async function compressImageIfLarge(file: File): Promise<File> {
  // Compress large camera photos cleanly under Vercel's serverless body limit
  if (!file.type.startsWith("image/") || file.size <= 900 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1400;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
          resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.86
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export async function uploadMediaFile(
  file: File
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  try {
    const prepared = await compressImageIfLarge(file);
    const fd = new FormData();
    fd.append("file", prepared);

    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    const rawText = await res.text();
    let data: { url?: string; error?: string } = {};
    try {
      data = JSON.parse(rawText);
    } catch {
      // Non-JSON response (e.g. 413 Request Entity Too Large)
    }

    if (!res.ok || !data.url) {
      return {
        ok: false,
        error:
          data.error ||
          (res.status === 413
            ? "Image exceeds 4MB limit. Please choose a smaller photo."
            : "File upload failed."),
      };
    }

    return { ok: true, url: data.url };
  } catch {
    return { ok: false, error: "Network error during upload." };
  }
}
