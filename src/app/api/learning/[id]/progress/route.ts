import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAuth, verifyCsrfOrigin } from "@/lib/auth";

const progressSchema = z.object({
  status: z.enum(["IN_PROGRESS", "COMPLETED"]),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const user = await requireAuth();
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = progressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid progress status" }, { status: 400 });
    }

    const resource = await prisma.learningResource.findFirst({
      where: { OR: [{ id }, { slug: id }], deletedAt: null, published: true },
    });
    if (!resource) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    const progress = await prisma.learningProgress.upsert({
      where: { userId_resourceId: { userId: user.id, resourceId: resource.id } },
      update: { status: parsed.data.status },
      create: { userId: user.id, resourceId: resource.id, status: parsed.data.status },
    });

    return NextResponse.json({ progress });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}
