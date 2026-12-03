export function resolveClubEmail(configuredEmail?: string | null): string {
  if (process.env.CONTACT_TO_EMAIL) return process.env.CONTACT_TO_EMAIL;
  if (configuredEmail && configuredEmail !== "contact@ignite-gecjamui.org") {
    return configuredEmail;
  }
  return "igniteclubgecjamui@gmail.com";
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapIgniteEmailLayout({
  siteUrl,
  badgeText,
  heading,
  subtitle,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  footerNote,
}: {
  siteUrl: string;
  badgeText: string;
  heading: string;
  subtitle: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  footerNote: string;
}): string {
  const logoUrl = `${siteUrl}/images/ignite-logo.jpg`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#050814;background-image:radial-gradient(circle at 20% 10%,rgba(6,182,212,0.18),transparent 45%),radial-gradient(circle at 80% 90%,rgba(139,92,246,0.18),transparent 45%);font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#F8FAFC;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#050814;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#0D1530;border:1px solid #1E2E5C;border-radius:18px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.55);">
          <!-- Gradient Top Bar matching IGNITE website -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#06B6D4 0%,#A855F7 50%,#EC4899 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Header -->
          <tr>
            <td style="padding:28px 28px 18px 28px;background:linear-gradient(180deg,#101935 0%,#0D1530 100%);border-bottom:1px solid #1E2E5C;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td width="52" valign="middle">
                    <img src="${logoUrl}" alt="IGNITE Club GEC Jamui" width="44" height="44" style="display:block;width:44px;height:44px;border-radius:9999px;border:2px solid #22D3EE;object-fit:cover;" />
                  </td>
                  <td valign="middle" style="padding-left:12px;">
                    <div style="font-size:15px;font-weight:800;letter-spacing:1.2px;color:#F8FAFC;text-transform:uppercase;">IGNITE TECHNICAL &amp; INNOVATION CLUB</div>
                    <div style="font-size:11px;font-weight:600;letter-spacing:1.4px;color:#22D3EE;text-transform:uppercase;margin-top:2px;">Government Engineering College, Jamui</div>
                  </td>
                </tr>
              </table>

              <div style="margin-top:18px;">
                <span style="display:inline-block;padding:4px 12px;border-radius:999px;border:1px solid rgba(34,211,238,0.4);background-color:rgba(6,182,212,0.14);color:#22D3EE;font-size:11px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;">
                  ${escapeHtml(badgeText)}
                </span>
              </div>

              <h1 style="margin:12px 0 6px 0;font-size:22px;line-height:1.3;font-weight:800;color:#F8FAFC;">
                ${escapeHtml(heading)}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#A9B7D6;">
                ${escapeHtml(subtitle)}
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:24px 28px;font-size:14px;line-height:1.7;color:#CBD5E1;">
              ${bodyHtml}

              <div style="margin-top:24px;text-align:center;">
                <a href="${ctaUrl}" style="display:inline-block;padding:12px 26px;border-radius:12px;background:linear-gradient(135deg,#06B6D4 0%,#8B5CF6 55%,#EC4899 100%);color:#FFFFFF;font-size:13px;font-weight:700;text-decoration:none;letter-spacing:0.6px;text-transform:uppercase;">
                  ${escapeHtml(ctaLabel)}
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 28px;background-color:#070C1D;border-top:1px solid #1E2E5C;text-align:center;">
              <p style="margin:0 0 6px 0;font-size:12px;color:#A9B7D6;">
                <strong style="color:#22D3EE;">&ldquo;Ignite ideas. Build the future.&rdquo;</strong>
              </p>
              <p style="margin:0;font-size:11px;line-height:1.5;color:#7384AB;">
                ${escapeHtml(footerNote)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildContactAdminEmailHtml(input: {
  siteUrl: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
}): string {
  const safeName = escapeHtml(input.fullName);
  const safeEmail = escapeHtml(input.email);
  const safeSubject = escapeHtml(input.subject);
  const safeMessage = escapeHtml(input.message).replace(/\r?\n/g, "<br />");

  const bodyHtml = `
    <div style="background-color:#070C1D;border:1px solid #1E2E5C;border-radius:12px;padding:16px 18px;margin-bottom:18px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;">
        <tr>
          <td style="padding:5px 0;color:#7384AB;width:110px;font-weight:600;">Sender Name</td>
          <td style="padding:5px 0;color:#F8FAFC;font-weight:700;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#7384AB;font-weight:600;">Sender Email</td>
          <td style="padding:5px 0;"><a href="mailto:${safeEmail}" style="color:#22D3EE;text-decoration:none;font-weight:600;">${safeEmail}</a></td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#7384AB;font-weight:600;">Subject</td>
          <td style="padding:5px 0;color:#A855F7;font-weight:700;">${safeSubject}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#7384AB;font-weight:600;">Received At</td>
          <td style="padding:5px 0;color:#A9B7D6;">${escapeHtml(input.submittedAt)}</td>
        </tr>
      </table>
    </div>

    <div style="background-color:#070C1D;border-left:3px solid #22D3EE;border-radius:8px;padding:14px 16px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:1px;color:#22D3EE;text-transform:uppercase;margin-bottom:8px;">
        Message Content
      </div>
      <div style="font-size:14px;line-height:1.65;color:#F8FAFC;">
        ${safeMessage}
      </div>
    </div>
  `;

  return wrapIgniteEmailLayout({
    siteUrl: input.siteUrl,
    badgeText: "New Contact Form Inquiry",
    heading: input.subject,
    subtitle: `You received a new message from ${input.fullName} via the IGNITE Club website contact form.`,
    bodyHtml,
    ctaLabel: "Open Admin Messages",
    ctaUrl: `${input.siteUrl}/admin/messages`,
    footerNote: `Tip: Click Reply in Gmail to reply directly to ${input.email}.`,
  });
}

export function buildContactAutoReplyHtml(input: {
  siteUrl: string;
  fullName: string;
  subject: string;
  message: string;
  clubEmail: string;
}): string {
  const safeName = escapeHtml(input.fullName);
  const safeSubject = escapeHtml(input.subject);
  const safeMessage = escapeHtml(input.message).replace(/\r?\n/g, "<br />");

  const bodyHtml = `
    <p style="margin:0 0 14px 0;color:#F8FAFC;">
      Hi <strong style="color:#22D3EE;">${safeName}</strong>,
    </p>
    <p style="margin:0 0 16px 0;color:#CBD5E1;">
      Thank you for filling out the contact form on the <strong style="color:#F8FAFC;">IGNITE Technical &amp; Innovation Club</strong> website! Your message has been successfully delivered to our club team at <strong style="color:#22D3EE;">${escapeHtml(input.clubEmail)}</strong>.
    </p>
    <p style="margin:0 0 18px 0;color:#CBD5E1;">
      Our coordinators will review your inquiry and get back to you as soon as possible.
    </p>

    <div style="background-color:#070C1D;border:1px solid #1E2E5C;border-left:3px solid #A855F7;border-radius:10px;padding:14px 16px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:1px;color:#A855F7;text-transform:uppercase;margin-bottom:6px;">
        Your Submitted Details
      </div>
      <div style="font-size:13px;color:#F8FAFC;font-weight:600;margin-bottom:6px;">
        Subject: ${safeSubject}
      </div>
      <div style="font-size:13px;line-height:1.6;color:#A9B7D6;">
        ${safeMessage}
      </div>
    </div>
  `;

  return wrapIgniteEmailLayout({
    siteUrl: input.siteUrl,
    badgeText: "Message Confirmation",
    heading: "Thank You for Reaching Out!",
    subtitle: "We appreciate you connecting with IGNITE Technical & Innovation Club — GEC Jamui.",
    bodyHtml,
    ctaLabel: "Explore IGNITE Website",
    ctaUrl: input.siteUrl,
    footerNote: `Government Engineering College, Jamui, Bihar • Need urgent assistance? Reply directly to ${input.clubEmail}.`,
  });
}

export function buildMemberWelcomeEmailHtml(input: {
  siteUrl: string;
  fullName: string;
  email: string;
  department: string;
  academicYear: string;
  rollNumber: string;
  requireApproval: boolean;
  verifyLink: string;
  clubEmail: string;
}): string {
  const safeName = escapeHtml(input.fullName);
  const safeEmail = escapeHtml(input.email);
  const safeDept = escapeHtml(input.department);
  const safeYear = escapeHtml(input.academicYear);
  const safeRoll = escapeHtml(input.rollNumber);

  const statusNote = input.requireApproval
    ? "Your membership application is currently pending administrator review. Once approved, you will unlock full access to member resources, events, and projects."
    : "Your IGNITE member account is active! Click below to verify your email address and dive straight into your member portal.";

  const bodyHtml = `
    <p style="margin:0 0 14px 0;color:#F8FAFC;">
      Hi <strong style="color:#22D3EE;">${safeName}</strong>,
    </p>
    <p style="margin:0 0 16px 0;color:#CBD5E1;">
      Thank you for creating your member account with <strong style="color:#F8FAFC;">IGNITE Technical &amp; Innovation Club</strong> at Government Engineering College, Jamui! We are excited to welcome you to our builder and innovator community.
    </p>
    <p style="margin:0 0 18px 0;color:#CBD5E1;">
      ${statusNote}
    </p>

    <div style="background-color:#070C1D;border:1px solid #1E2E5C;border-radius:12px;padding:16px 18px;margin-bottom:18px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:1px;color:#22D3EE;text-transform:uppercase;margin-bottom:10px;">
        Your Member Profile Summary
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;">
        <tr>
          <td style="padding:4px 0;color:#7384AB;width:120px;font-weight:600;">Member Name</td>
          <td style="padding:4px 0;color:#F8FAFC;font-weight:700;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#7384AB;font-weight:600;">Registered Email</td>
          <td style="padding:4px 0;color:#22D3EE;font-weight:600;">${safeEmail}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#7384AB;font-weight:600;">Roll Number</td>
          <td style="padding:4px 0;color:#F8FAFC;">${safeRoll}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#7384AB;font-weight:600;">Department</td>
          <td style="padding:4px 0;color:#CBD5E1;">${safeDept} (${safeYear})</td>
        </tr>
      </table>
    </div>

    <div style="background-color:#070C1D;border-left:3px solid #A855F7;border-radius:8px;padding:14px 16px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:1px;color:#A855F7;text-transform:uppercase;margin-bottom:8px;">
        What You Can Do Next
      </div>
      <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.75;color:#CBD5E1;">
        <li>Register for upcoming hackathons, workshops &amp; coding sprints</li>
        <li>Submit your engineering builds to the IGNITE Project Showcase</li>
        <li>Follow curated tech roadmaps in the Learning Hub &amp; earn leaderboard points</li>
      </ul>
    </div>
  `;

  return wrapIgniteEmailLayout({
    siteUrl: input.siteUrl,
    badgeText: "Welcome to IGNITE Club",
    heading: "Thank You for Creating Your IGNITE Account!",
    subtitle: "Your journey with IGNITE Technical & Innovation Club — GEC Jamui begins now.",
    bodyHtml,
    ctaLabel: "Verify Email & Sign In",
    ctaUrl: input.verifyLink,
    footerNote: `Need help getting started? Reply to this email or write to ${input.clubEmail}.`,
  });
}

export function buildNewMemberAdminNoticeHtml(input: {
  siteUrl: string;
  fullName: string;
  email: string;
  department: string;
  academicYear: string;
  rollNumber: string;
  status: string;
}): string {
  const bodyHtml = `
    <div style="background-color:#070C1D;border:1px solid #1E2E5C;border-radius:12px;padding:16px 18px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;">
        <tr>
          <td style="padding:4px 0;color:#7384AB;width:120px;font-weight:600;">Full Name</td>
          <td style="padding:4px 0;color:#F8FAFC;font-weight:700;">${escapeHtml(input.fullName)}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#7384AB;font-weight:600;">Email</td>
          <td style="padding:4px 0;color:#22D3EE;font-weight:600;">${escapeHtml(input.email)}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#7384AB;font-weight:600;">Roll Number</td>
          <td style="padding:4px 0;color:#F8FAFC;">${escapeHtml(input.rollNumber)}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#7384AB;font-weight:600;">Branch &amp; Year</td>
          <td style="padding:4px 0;color:#CBD5E1;">${escapeHtml(input.department)} — ${escapeHtml(input.academicYear)}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#7384AB;font-weight:600;">Account Status</td>
          <td style="padding:4px 0;color:#A855F7;font-weight:700;">${escapeHtml(input.status)}</td>
        </tr>
      </table>
    </div>
  `;

  return wrapIgniteEmailLayout({
    siteUrl: input.siteUrl,
    badgeText: "New Member Registration",
    heading: `${input.fullName} Joined IGNITE`,
    subtitle: "A new student member account was registered on the IGNITE Club platform.",
    bodyHtml,
    ctaLabel: "Review Members in Admin",
    ctaUrl: `${input.siteUrl}/admin/members`,
    footerNote: "Automated membership notification from IGNITE Technical & Innovation Club.",
  });
}
