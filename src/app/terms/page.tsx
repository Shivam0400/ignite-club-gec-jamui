import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-bold text-[#F8FAFC]">Terms &amp; Conditions</h1>
        <div className="ignite-card space-y-4 rounded-2xl p-6 text-sm leading-relaxed text-[#A1AFC0]">
          <p>
            Members and event participants agree to uphold academic integrity, respectful collaboration, and responsible engineering practices across all IGNITE workshops, hackathons, and project submissions.
          </p>
          <p>
            Plagiarized submissions, unauthorized access attempts, or abusive behavior may result in suspension or removal by club administrators.
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
