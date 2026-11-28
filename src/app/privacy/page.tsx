import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-bold text-[#F8FAFC]">Privacy Policy</h1>
        <div className="ignite-card space-y-4 rounded-2xl p-6 text-sm leading-relaxed text-[#A1AFC0]">
          <p>
            IGNITE Technical &amp; Innovation Club at Government Engineering College, Jamui collects only the information necessary to operate student club memberships, event registrations, project showcases, and certificates.
          </p>
          <p>
            Passwords are hashed using Argon2id and never stored or logged in plaintext. Session cookies are HTTP-only and revocable. Private member contact information is accessible only to the member and authorized club administrators.
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
