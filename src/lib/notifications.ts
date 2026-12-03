import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

export async function createNotification(input: {
  userId: string;
  type: "EVENT" | "PROJECT" | "MEMBERSHIP" | "ANNOUNCEMENT" | "SYSTEM" | "ADMIN";
  title: string;
  message: string;
  linkUrl?: string;
}) {
  return prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      linkUrl: input.linkUrl ?? null,
    },
  });
}

export async function notifyActiveMembers(input: {
  type: "EVENT" | "PROJECT" | "MEMBERSHIP" | "ANNOUNCEMENT" | "SYSTEM" | "ADMIN";
  title: string;
  message: string;
  linkUrl?: string;
  audience?: string;
}) {
  const roleFilter =
    input.audience === "TEAM_LEADERS"
      ? ["SUPER_ADMIN", "ADMIN", "FACULTY_COORDINATOR", "TEAM_LEADER"]
      : undefined;

  const users = await prisma.user.findMany({
    where: {
      deletedAt: null,
      status: "ACTIVE",
      ...(roleFilter ? { role: { name: { in: roleFilter } } } : {}),
    },
    select: { id: true },
  });

  if (users.length === 0) return { count: 0 };

  await prisma.notification.createMany({
    data: users.map((u) => ({
      userId: u.id,
      type: input.type,
      title: input.title,
      message: input.message,
      linkUrl: input.linkUrl ?? null,
    })),
  });

  return { count: users.length };
}

async function sendViaGmailSmtp(input: {
  to: string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ sent: boolean; provider: string; reason?: string }> {
  const user = process.env.GMAIL_USER || "igniteclubgecjamui@gmail.com";
  const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  if (!pass) {
    return { sent: false, provider: "gmail", reason: "GMAIL_APP_PASSWORD_MISSING" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"IGNITE Technical & Innovation Club" <${user}>`,
      to: input.to.join(", "),
      ...(input.replyTo ? { replyTo: input.replyTo } : {}),
      subject: input.subject,
      html: input.html,
    });

    return { sent: true, provider: "gmail" };
  } catch (err) {
    console.error("Gmail SMTP send error:", err);
    return { sent: false, provider: "gmail", reason: "GMAIL_SMTP_ERROR" };
  }
}

async function sendViaResend(input: {
  to: string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ sent: boolean; provider: string; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "IGNITE Club GEC Jamui <onboarding@resend.dev>";

  if (!apiKey) {
    return { sent: false, provider: "none", reason: "EMAIL_PROVIDER_NOT_CONFIGURED" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: input.to,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
        subject: input.subject,
        html: input.html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error(`Resend HTTP ${res.status}:`, errText.slice(0, 300));
      return {
        sent: false,
        provider: "resend",
        reason: `PROVIDER_HTTP_${res.status}`,
      };
    }

    return { sent: true, provider: "resend" };
  } catch (err) {
    console.error("Resend network error:", err);
    return { sent: false, provider: "resend", reason: "PROVIDER_NETWORK_ERROR" };
  }
}

export async function sendEmailNotification(input: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ sent: boolean; provider: string; reason?: string }> {
  const toList = Array.isArray(input.to) ? input.to : [input.to];
  const hasCustomResendDomain = Boolean(process.env.EMAIL_FROM && process.env.RESEND_API_KEY);
  const hasGmailSmtp = Boolean((process.env.GMAIL_APP_PASSWORD || "").trim());

  if (hasCustomResendDomain) {
    const primary = await sendViaResend({ ...input, to: toList });
    if (primary.sent || !hasGmailSmtp) return primary;
    return sendViaGmailSmtp({ ...input, to: toList });
  }

  if (hasGmailSmtp) {
    const primary = await sendViaGmailSmtp({ ...input, to: toList });
    if (primary.sent || !process.env.RESEND_API_KEY) return primary;
    return sendViaResend({ ...input, to: toList });
  }

  return sendViaResend({ ...input, to: toList });
}
