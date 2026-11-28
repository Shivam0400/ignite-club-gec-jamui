import { NextResponse } from "next/server";
import {
  getCurrentUser,
  getRequestClientInfo,
  revokeCurrentSession,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function POST(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const user = await getCurrentUser();
  const { ipAddress } = await getRequestClientInfo();
  await revokeCurrentSession();

  if (user) {
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "USER_LOGOUT",
      entityType: "Session",
      entityId: user.sessionId,
      ipAddress,
    });
  }

  return NextResponse.json({ ok: true });
}
