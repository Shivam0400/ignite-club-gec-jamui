import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await requirePermission("registrations.manage");
    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get("eventId");
    const status = searchParams.get("status");

    const registrations = await prisma.eventRegistration.findMany({
      where: {
        ...(eventId && eventId !== "ALL" ? { eventId } : {}),
        ...(status && status !== "ALL" ? { status } : {}),
      },
      include: {
        event: { select: { id: true, title: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ registrations });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to fetch registrations" }, { status: 500 });
  }
}
