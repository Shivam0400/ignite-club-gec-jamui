import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requirePermission } from "@/lib/auth";

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("registrations.manage");
    const { id } = await context.params;

    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const registrations = await prisma.eventRegistration.findMany({
      where: { eventId: id },
      orderBy: { createdAt: "desc" },
    });

    const headers = [
      "Registration ID",
      "Type",
      "Team Name",
      "Participant Name",
      "Email",
      "Department",
      "Academic Year",
      "Roll Number",
      "Phone",
      "Status",
      "Checked In",
      "Registered At",
    ];

    const rows = registrations.map((r) => [
      r.registrationUid,
      r.registrationType,
      r.teamName ?? "",
      r.participantName,
      r.participantEmail,
      r.department ?? "",
      r.academicYear ?? "",
      r.rollNumber ?? "",
      r.phone ?? "",
      r.status,
      r.checkedIn ? "Yes" : "No",
      r.createdAt.toISOString(),
    ]);

    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${event.slug}-participants.csv"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to export CSV" }, { status: 500 });
  }
}
