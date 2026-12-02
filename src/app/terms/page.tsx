import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SpotlightCard } from "@/components/MotionPrimitives";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <PublicShell>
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
