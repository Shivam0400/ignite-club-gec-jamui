import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getRequestClientInfo, verifyCsrfOrigin } from "@/lib/auth";
import { contactMessageSchema } from "@/lib/validation";
import { sendEmailNotification } from "@/lib/notifications";
import { getCachedSiteSettings } from "@/lib/public-cache";
import { getSiteUrl } from "@/lib/seo";
import {
  buildContactAdminEmailHtml,
  buildContactAutoReplyHtml,
} from "@/lib/email-templates";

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

    const settings = await getCachedSiteSettings();
    const clubEmail =
      process.env.CONTACT_TO_EMAIL ||
      (settings.contactEmail && settings.contactEmail !== "contact@ignite-gecjamui.org"
        ? settings.contactEmail
        : "igniteclubgecjamui@gmail.com");
    const siteUrl = getSiteUrl();
    const submittedAt =
      new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      }) + " IST";

    const [adminEmailResult, autoReplyResult] = await Promise.all([
      sendEmailNotification({
        to: clubEmail,
        replyTo: email,
        subject: `[IGNITE Contact] ${subject} — ${fullName}`,
        html: buildContactAdminEmailHtml({
          siteUrl,
          fullName,
          email,
          subject,
          message,
          submittedAt,
        }),
      }),
      sendEmailNotification({
        to: email,
        replyTo: clubEmail,
        subject: "Thank you for contacting IGNITE Club GEC Jamui",
        html: buildContactAutoReplyHtml({
          siteUrl,
          fullName,
          subject,
          message,
          clubEmail,
        }),
      }),
    ]);

    return NextResponse.json(
      {
        message: autoReplyResult.sent
          ? "Thank you! Your message has been sent and a confirmation email is on its way."
          : "Thank you. Your message has been received by the IGNITE team.",
        id: saved.id,
        adminEmailSent: adminEmailResult.sent,
        autoReplySent: autoReplyResult.sent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact submit error:", error);
    return NextResponse.json({ error: "Failed to submit contact message." }, { status: 500 });
  }
}
