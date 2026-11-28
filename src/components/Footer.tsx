import Link from "next/link";
import { Github, Linkedin, Instagram, Youtube, Mail, MapPin } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

interface FooterProps {
  settings: {
    clubName: string;
    tagline: string;
    collegeName: string;
    collegeLocation: string;
    logoUrl: string;
    contactEmail: string;
    collegeAddress: string;
    socialLinks: Record<string, string>;
  };
}

export function Footer({ settings }: FooterProps) {
  const year = new Date().getFullYear();
  const socials = settings.socialLinks || {};

  return (
    <footer className="border-t border-[#263548] bg-[#0D1420]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-1">
            <div className="flex items-center gap-3">
              <BrandLogo size={48} src={settings.logoUrl} />
              <div>
                <p className="font-heading text-base font-bold text-[#F8FAFC]">
                  {settings.clubName}
                </p>
                <p className="font-mono text-xs text-[#FFB347]">{settings.tagline}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#A1AFC0]">
              Student-led engineering, software, AI/ML, and innovation community at{" "}
              <span className="text-[#F8FAFC]">{settings.collegeName}</span>.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {socials.github && (
                <a
                  href={socials.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="rounded-lg border border-[#263548] bg-[#121C2A] p-2 text-[#A1AFC0] transition hover:border-[#FF6B2C]/50 hover:text-white"
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              {socials.linkedin && (
                <a
                  href={socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="rounded-lg border border-[#263548] bg-[#121C2A] p-2 text-[#A1AFC0] transition hover:border-[#FF6B2C]/50 hover:text-white"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              {socials.instagram && (
                <a
                  href={socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="rounded-lg border border-[#263548] bg-[#121C2A] p-2 text-[#A1AFC0] transition hover:border-[#FF6B2C]/50 hover:text-white"
                >
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {socials.youtube && (
                <a
                  href={socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="rounded-lg border border-[#263548] bg-[#121C2A] p-2 text-[#A1AFC0] transition hover:border-[#FF6B2C]/50 hover:text-white"
                >
                  <Youtube className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-mono text-xs font-semibold tracking-wider text-[#F8FAFC] uppercase">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A1AFC0]">
              <li><Link href="/about" className="hover:text-[#FF6B2C]">About IGNITE</Link></li>
              <li><Link href="/events" className="hover:text-[#FF6B2C]">Events & Hackathons</Link></li>
              <li><Link href="/projects" className="hover:text-[#FF6B2C]">Project Showcase</Link></li>
              <li><Link href="/learning-hub" className="hover:text-[#FF6B2C]">Learning Hub</Link></li>
              <li><Link href="/leaderboard" className="hover:text-[#FF6B2C]">Leaderboard</Link></li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="font-mono text-xs font-semibold tracking-wider text-[#F8FAFC] uppercase">
              Community
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A1AFC0]">
              <li><Link href="/team" className="hover:text-[#FF6B2C]">Team Directory</Link></li>
              <li><Link href="/gallery" className="hover:text-[#FF6B2C]">Visual Gallery</Link></li>
              <li><Link href="/join" className="hover:text-[#FF6B2C]">Become a Member</Link></li>
              <li><Link href="/login" className="hover:text-[#FF6B2C]">Member Login</Link></li>
              <li><Link href="/contact" className="hover:text-[#FF6B2C]">Contact Us</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-mono text-xs font-semibold tracking-wider text-[#F8FAFC] uppercase">
              Institution & Contact
            </h3>
            <div className="mt-4 space-y-3 text-sm text-[#A1AFC0]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B2C]" />
                <span>{settings.collegeAddress}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#FF6B2C]" />
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-white">
                  {settings.contactEmail}
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#263548] pt-8 text-xs text-[#A1AFC0] sm:flex-row">
          <p>
            &copy; {year} {settings.clubName} &bull; {settings.collegeName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-[#F8FAFC]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#F8FAFC]">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
