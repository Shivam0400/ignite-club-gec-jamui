import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await requirePermission("audit.view");
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action")?.trim();
    const limit = Math.min(200, Number(searchParams.get("limit") || 100));

    const logs = await prisma.auditLog.findMany({
      where: action ? { action: { contains: action } } : undefined,
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return NextResponse.json({ logs });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load audit logs" }, { status: 500 });
  }
}
