import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PublicShell, getSiteSettings } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { ContactForm } from "@/components/ContactForm";
import { SpotlightCard } from "@/components/MotionPrimitives";
import { buildBreadcrumbJsonLd, buildPageMetadata, JsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Reach out to IGNITE Technical & Innovation Club at Government Engineering College, Jamui for partnerships, sponsorships, events, and support.",
  path: "/contact",
  keywords: ["Contact IGNITE GEC Jamui", "GEC Jamui club email"],
});

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <PublicShell>
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <PageHeroBanner
        eyebrow="Get In Touch"
        title="Contact"
        highlight="IGNITE"
        description="Questions about membership, campus hackathons, technical speaker sessions, or collaborations? Send us a direct message."
        breadcrumbLabel="Contact"
      />

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:px-8">
        <div className="space-y-5 lg:col-span-5">
          <SpotlightCard className="rounded-2xl p-6">
            <h2 className="font-heading text-xl font-bold text-[var(--text-primary)]">
              Official Channels
            </h2>
            <div className="mt-5 space-y-4 text-sm text-[var(--text-secondary)]">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/10 text-[#FF6B2C]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">Campus Address</p>
                  <p>{settings.collegeAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FFB347]/35 bg-[#FFB347]/10 text-[#FFB347]">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">Email</p>
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-[#FF6B2C]">
                    {settings.contactEmail}
                  </a>
                </div>
              </div>
              {settings.contactPhone && (
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">Phone</p>
                    <p>{settings.contactPhone}</p>
                  </div>
                </div>
              )}
            </div>
          </SpotlightCard>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </PublicShell>
  );
}
