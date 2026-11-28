import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAuth, verifyCsrfOrigin } from "@/lib/auth";

export async function GET() {
  try {
    const user = await requireAuth();
    const [notifications, preferences] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.notificationPreference.findUnique({
        where: { userId: user.id },
      }),
    ]);

    return NextResponse.json({ notifications, preferences });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}

const patchSchema = z.object({
  action: z.enum(["MARK_READ", "MARK_ALL_READ", "UPDATE_PREFS"]),
  id: z.string().optional(),
  preferences: z
    .object({
      inAppEvents: z.boolean().optional(),
      inAppProjects: z.boolean().optional(),
      inAppAnnouncements: z.boolean().optional(),
      emailNotifications: z.boolean().optional(),
    })
    .optional(),
});

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const user = await requireAuth();
    const body = await req.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    if (parsed.data.action === "MARK_ALL_READ") {
      await prisma.notification.updateMany({
        where: { userId: user.id, isRead: false },
        data: { isRead: true, readAt: new Date() },
      });
      return NextResponse.json({ ok: true });
    }

    if (parsed.data.action === "MARK_READ" && parsed.data.id) {
      await prisma.notification.updateMany({
        where: { id: parsed.data.id, userId: user.id },
        data: { isRead: true, readAt: new Date() },
      });
      return NextResponse.json({ ok: true });
    }

    if (parsed.data.action === "UPDATE_PREFS" && parsed.data.preferences) {
      const prefs = await prisma.notificationPreference.upsert({
        where: { userId: user.id },
        update: parsed.data.preferences,
        create: {
          userId: user.id,
          inAppEvents: parsed.data.preferences.inAppEvents ?? true,
          inAppProjects: parsed.data.preferences.inAppProjects ?? true,
          inAppAnnouncements: parsed.data.preferences.inAppAnnouncements ?? true,
          emailNotifications: parsed.data.preferences.emailNotifications ?? true,
        },
      });
      return NextResponse.json({ preferences: prefs });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update notifications" }, { status: 500 });
  }
}
