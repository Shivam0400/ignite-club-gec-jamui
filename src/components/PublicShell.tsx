import React from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlobalAnimatedBackdrop } from "@/components/GlobalAnimatedBackdrop";

export async function getSiteSettings() {
  const row = await prisma.websiteSetting.findUnique({ where: { key: "global" } }).catch(() => null);
  return {
    siteTitle: row?.siteTitle || "IGNITE Technical & Innovation Club | Government Engineering College, Jamui",
    clubName: row?.clubName || "IGNITE Technical & Innovation Club",
    tagline: row?.tagline || "Ignite ideas. Build the future.",
    collegeName: row?.collegeName || "Government Engineering College, Jamui",
    collegeLocation: row?.collegeLocation || "Jamui, Bihar, India",
    logoUrl: row?.logoUrl || "/images/ignite-logo.jpg",
    contactEmail: row?.contactEmail || "contact@ignite-gecjamui.org",
    contactPhone: row?.contactPhone || "",
    collegeAddress: row?.collegeAddress || "Government Engineering College, Jamui, Bihar, India",
    socialLinks: safeJsonParse<Record<string, string>>(row?.socialLinks, {}),
    requireMemberApproval: row?.requireMemberApproval ?? false,
    maintenanceMode: row?.maintenanceMode ?? false,
  };
}

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [settings, user] = await Promise.all([getSiteSettings(), getCurrentUser()]);

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <GlobalAnimatedBackdrop />
      <Navbar
        logoUrl={settings.logoUrl}
        clubName={settings.clubName}
        user={
          user
            ? {
                id: user.id,
                email: user.email,
                role: user.role,
                fullName: user.profile?.fullName || user.email,
              }
            : null
        }
      />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
