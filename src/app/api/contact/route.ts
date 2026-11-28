import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getRequestClientInfo, verifyCsrfOrigin } from "@/lib/auth";
import { contactMessageSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const { ipAddress } = await getRequestClientInfo();
    const rate = checkRateLimit(`contact:${ipAddress}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Please wait ${rate.retryAfterSec}s before sending another message.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form input" },
        { status: 400 }
      );
    }

    const { fullName, email, subject, message } = parsed.data;
    const saved = await prisma.contactMessage.create({
      data: {
        fullName,
        email,
        subject,
        message,
        ipAddress,
        status: "UNREAD",
      },
    });

    return NextResponse.json(
      {
        message: "Thank you. Your message has been received by the IGNITE team.",
        id: saved.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact submit error:", error);
    return NextResponse.json({ error: "Failed to submit contact message." }, { status: 500 });
  }
}
