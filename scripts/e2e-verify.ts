import "dotenv/config";
import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";
const prisma = new PrismaClient();

class CookieJar {
  private cookies = new Map<string, string>();

  capture(res: Response) {
    const setCookies = res.headers.getSetCookie?.() || [];
    for (const raw of setCookies) {
      const [pair] = raw.split(";");
      const idx = pair.indexOf("=");
      if (idx > 0) {
        const name = pair.slice(0, idx).trim();
        const val = pair.slice(idx + 1).trim();
        if (val === "" || raw.toLowerCase().includes("max-age=0")) {
          this.cookies.delete(name);
        } else {
          this.cookies.set(name, val);
        }
      }
    }
  }

  header(): string {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }
}

async function req(
  path: string,
  options: RequestInit & { jar?: CookieJar } = {}
): Promise<Response> {
  const headers = new Headers(options.headers || {});
  if (options.jar) {
    const c = options.jar.header();
    if (c) headers.set("cookie", c);
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    redirect: "manual",
  });
  if (options.jar) options.jar.capture(res);
  return res;
}

async function main() {
  console.log(`Running E2E verification against ${BASE_URL}...`);

  // 1. Public Routes & Branding Checks
  const publicRoutes = [
    "/",
    "/about",
    "/events",
    "/projects",
    "/learning-hub",
    "/team",
    "/gallery",
    "/leaderboard",
    "/contact",
    "/join",
    "/login",
    "/register",
    "/forgot-password",
    "/sitemap.xml",
    "/robots.txt",
  ];

  for (const route of publicRoutes) {
    const res = await req(route);
    assert.equal(res.status, 200, `Expected 200 on ${route}, got ${res.status}`);
    const body = await res.text();
    assert.ok(
      !body.includes("Where Ideas Turn Into Innovation"),
      `Banned old tagline appeared on ${route}`
    );
  }

  const homeHtml = await (await req("/")).text();
  assert.ok(homeHtml.includes("IGNITE"), "Homepage missing IGNITE branding");
  assert.ok(homeHtml.includes("Government Engineering College, Jamui"), "Homepage missing college name");
  console.log("✔ All 15 public routes & branding checks passed");

  // 2. Private Route Redirect & API Auth Enforcement
  for (const priv of ["/dashboard", "/admin"]) {
    const res = await req(priv);
    assert.equal(res.status, 307, `Expected redirect on unauthenticated ${priv}, got ${res.status}`);
  }
  for (const apiPriv of ["/api/member/dashboard", "/api/admin/overview", "/api/admin/administrators"]) {
    const res = await req(apiPriv);
    assert.equal(res.status, 401, `Expected 401 on unauthenticated ${apiPriv}, got ${res.status}`);
  }
  console.log("✔ Unauthenticated route and API protection passed");

  // 3. Contact Form Persistence
  const contactRes = await req("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "E2E Tester",
      email: "e2e-contact@gecjamui.ac.in",
      subject: "E2E Verification Contact",
      message: "Automated end-to-end persistence verification message.",
    }),
  });
  assert.equal(contactRes.status, 201, "Contact message creation failed");
  const contactJson = await contactRes.json();
  console.log("✔ Contact message persisted in DB");

  // 4. Member Registration + Privilege Escalation Block + Login + Portal CRUD
  const testEmail = `e2e-student-${Date.now()}@gecjamui.ac.in`;
  const testPassword = "TestStudent#2026!";
  const memberJar = new CookieJar();

  const regRes = await req("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "E2E Student Builder",
      email: testEmail,
      password: testPassword,
      confirmPassword: testPassword,
      department: "Computer Science & Engineering",
      academicYear: "2nd Year",
      rollNumber: "24CSE999",
      skills: ["TypeScript", "Next.js"],
      role: "SUPER_ADMIN", // Attempt privilege escalation!
    }),
  });
  assert.equal(regRes.status, 201, "Member registration failed");

  const loginMemberRes = await req("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    jar: memberJar,
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  assert.equal(loginMemberRes.status, 200, "Member login failed");
  const loginMemberData = await loginMemberRes.json();
  assert.equal(loginMemberData.user.role, "MEMBER", "Privilege escalation was not blocked!");
  console.log("✔ Member registration, login, and role-escalation protection passed");

  // Member blocked from Admin APIs
  const memberAdminAttempt = await req("/api/admin/administrators", { jar: memberJar });
  assert.equal(memberAdminAttempt.status, 403, "Member must get 403 on admin endpoints");

  // Member uploads invalid file -> rejected
  const badForm = new FormData();
  badForm.append("file", new Blob(["not-a-real-jpg"], { type: "image/jpeg" }), "fake.jpg");
  const badUploadRes = await req("/api/uploads", {
    method: "POST",
    jar: memberJar,
    body: badForm,
  });
  assert.equal(badUploadRes.status, 400, "Invalid magic-byte upload should be rejected");
  console.log("✔ RBAC 403 & upload magic-byte validation passed");

  // Member updates profile, registers for sample event, submits project
  const profRes = await req("/api/member/profile", {
    method: "PATCH",
    jar: memberJar,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "E2E Student Updated",
      department: "Computer Science & Engineering",
      academicYear: "3rd Year",
      rollNumber: "24CSE999",
      skills: ["TypeScript", "Prisma"],
    }),
  });
  assert.equal(profRes.status, 200, "Profile update failed");

  const evRegRes = await req("/api/events/ignite-campus-hacksprint-sample/register", {
    method: "POST",
    jar: memberJar,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      registrationType: "INDIVIDUAL",
      participantName: "E2E Student Updated",
      participantEmail: testEmail,
    }),
  });
  assert.equal(evRegRes.status, 201, "Event registration failed");

  const projRes = await req("/api/projects", {
    method: "POST",
    jar: memberJar,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "E2E Campus Utility",
      shortDescription: "Automated E2E verification project submission.",
      fullDescription: "Detailed architecture description for E2E verification test project.",
      category: "Web Development",
      techStack: ["Next.js", "Prisma"],
    }),
  });
  assert.equal(projRes.status, 201, "Project submission failed");
  const projJson = await projRes.json();
  console.log("✔ Member profile update, event registration, and project submission passed");

  // 5. SUPER_ADMIN Login & Operations
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL || "shivamjais.op09@gmail.com";
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD;
  assert.ok(adminPassword, "INITIAL_ADMIN_PASSWORD must be set in env for E2E test");

  const adminJar = new CookieJar();
  const adminLoginRes = await req("/api/auth/login", {
    method: "POST",
    jar: adminJar,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });
  assert.equal(adminLoginRes.status, 200, "SUPER_ADMIN login failed");
  const adminLoginData = await adminLoginRes.json();
  assert.equal(adminLoginData.user.role, "SUPER_ADMIN");

  const overviewRes = await req("/api/admin/overview", { jar: adminJar });
  assert.equal(overviewRes.status, 200, "Admin overview failed");

  const approveProjRes = await req(`/api/projects/${projJson.project.id}`, {
    method: "PATCH",
    jar: adminJar,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "APPROVED", published: true }),
  });
  assert.equal(approveProjRes.status, 200, "Admin project approval failed");

  const auditRes = await req("/api/admin/audit-logs", { jar: adminJar });
  assert.equal(auditRes.status, 200, "Audit logs endpoint failed");
  const auditJson = await auditRes.json();
  assert.ok(auditJson.logs.length > 0, "Audit logs should contain recorded entries");
  console.log("✔ SUPER_ADMIN login, overview, project approval, and audit logs passed");

  // 6. Logout & Session Revocation Verification
  const logoutRes = await req("/api/auth/logout", { method: "POST", jar: memberJar });
  assert.equal(logoutRes.status, 200);
  const afterLogoutMe = await req("/api/auth/me", { jar: memberJar });
  const afterLogoutJson = await afterLogoutMe.json();
  assert.equal(afterLogoutJson.user, null, "Session should be null after logout");
  console.log("✔ Logout & session revocation passed");

  // 7. Cleanup E2E test artifacts
  await prisma.project.delete({ where: { id: projJson.project.id } }).catch(() => {});
  await prisma.contactMessage.delete({ where: { id: contactJson.id } }).catch(() => {});
  await prisma.user.delete({ where: { email: testEmail } }).catch(() => {});
  await prisma.auditLog.deleteMany({ where: { actorEmail: testEmail } }).catch(() => {});
  console.log("✔ E2E test records cleaned up");
  console.log("ALL END-TO-END CHECKS PASSED!");
}

main()
  .catch((err) => {
    console.error("E2E verification failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
