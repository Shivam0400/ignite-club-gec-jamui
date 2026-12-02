import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { getCachedSiteSettings } from "@/lib/public-cache";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlobalAnimatedBackdrop } from "@/components/GlobalAnimatedBackdrop";

export async function getSiteSettings() {
  return getCachedSiteSettings();
}

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [settings, user] = await Promise.all([getCachedSiteSettings(), getCurrentUser()]);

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
