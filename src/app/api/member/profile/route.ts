import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getRequestClientInfo,
  requireAuth,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { profileUpdateSchema } from "@/lib/validation";

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const user = await requireAuth();
    const body = await req.json().catch(() => null);
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { personalEmail: d.personalEmail || null },
      }),
      prisma.profile.upsert({
        where: { userId: user.id },
        update: {
          fullName: d.fullName,
          department: d.department || null,
          academicYear: d.academicYear || null,
          rollNumber: d.rollNumber || null,
          bio: d.bio || null,
          skills: JSON.stringify(d.skills),
          githubUrl: d.githubUrl || null,
          linkedinUrl: d.linkedinUrl || null,
          portfolioUrl: d.portfolioUrl || null,
          phone: d.phone || null,
          avatarUrl: d.avatarUrl || null,
        },
        create: {
          userId: user.id,
          fullName: d.fullName,
          department: d.department || null,
          academicYear: d.academicYear || null,
          rollNumber: d.rollNumber || null,
          bio: d.bio || null,
          skills: JSON.stringify(d.skills),
          githubUrl: d.githubUrl || null,
          linkedinUrl: d.linkedinUrl || null,
          portfolioUrl: d.portfolioUrl || null,
          phone: d.phone || null,
          avatarUrl: d.avatarUrl || null,
        },
      }),
    ]);

    const { ipAddress } = await getRequestClientInfo();
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "PROFILE_UPDATED",
      entityType: "Profile",
      entityId: user.id,
      ipAddress,
    });

    return NextResponse.json({ message: "Profile updated successfully." });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
