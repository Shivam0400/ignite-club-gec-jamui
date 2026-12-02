import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SpotlightCard } from "@/components/MotionPrimitives";
import { buildBreadcrumbJsonLd, buildPageMetadata, JsonLdScript } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms and Conditions",
  description:
    "Terms, code of conduct, and academic integrity guidelines for IGNITE Technical & Innovation Club at GEC Jamui.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PublicShell>
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms and Conditions", path: "/terms" },
        ])}
      />
      <PageHeroBanner
        eyebrow="Community Standards"
        title="Terms &"
        highlight="Conditions"
        description="Code of conduct and academic integrity guidelines for IGNITE members and event participants."
        breadcrumbLabel="Terms & Conditions"
      />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <SpotlightCard className="space-y-4 rounded-2xl p-6 text-sm leading-relaxed text-[var(--text-secondary)] sm:p-8">
          <p>
            Members and event participants agree to uphold academic integrity, respectful collaboration, and responsible engineering practices across all IGNITE workshops, hackathons, and project submissions.
          </p>
          <p>
            Plagiarized submissions, unauthorized access attempts, or abusive behavior may result in suspension or removal by club administrators.
          </p>
        </SpotlightCard>
      </div>
    </PublicShell>
  );
}
