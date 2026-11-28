import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PublicShell, getSiteSettings } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach out to IGNITE Technical & Innovation Club at Government Engineering College, Jamui for partnerships, sponsorships, events, and support.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <PublicShell>
      <section className="border-b border-[#263548] bg-[#080B12] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
            Get In Touch
          </span>
          <h1 className="mt-2 font-heading text-4xl font-bold text-[#F8FAFC] sm:text-5xl">
            Contact IGNITE
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#A1AFC0]">
            Questions about membership, campus hackathons, technical speaker sessions, or collaborations? Send us a direct message.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-5 lg:col-span-5">
          <div className="ignite-card rounded-2xl p-6">
            <h2 className="font-heading text-xl font-bold text-[#F8FAFC]">Official Channels</h2>
            <div className="mt-5 space-y-4 text-sm text-[#A1AFC0]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#FF6B2C]" />
                <div>
                  <p className="font-semibold text-[#F8FAFC]">Campus Address</p>
                  <p>{settings.collegeAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#FFB347]" />
                <div>
                  <p className="font-semibold text-[#F8FAFC]">Email</p>
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-white">
                    {settings.contactEmail}
                  </a>
                </div>
              </div>
              {settings.contactPhone && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#22C55E]" />
                  <div>
                    <p className="font-semibold text-[#F8FAFC]">Phone</p>
                    <p>{settings.contactPhone}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </PublicShell>
  );
}
