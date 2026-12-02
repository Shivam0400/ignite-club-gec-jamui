import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SpotlightCard } from "@/components/MotionPrimitives";
import { buildBreadcrumbJsonLd, buildPageMetadata, JsonLdScript } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Privacy Policy for IGNITE Technical & Innovation Club at Government Engineering College, Jamui.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PublicShell>
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ])}
      />
      <PageHeroBanner
        eyebrow="Legal & Data Governance"
        title="Privacy"
        highlight="Policy"
        description="How IGNITE Technical & Innovation Club handles student member data securely and responsibly."
        breadcrumbLabel="Privacy Policy"
      />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <SpotlightCard className="space-y-4 rounded-2xl p-6 text-sm leading-relaxed text-[var(--text-secondary)] sm:p-8">
          <p>
            IGNITE Technical &amp; Innovation Club at Government Engineering College, Jamui collects only the information necessary to operate student club memberships, event registrations, project showcases, and certificates.
          </p>
          <p>
            Passwords are hashed using Argon2id and never stored or logged in plaintext. Session cookies are HTTP-only and revocable. Private member contact information is accessible only to the member and authorized club administrators.
          </p>
        </SpotlightCard>
      </div>
    </PublicShell>
  );
}
