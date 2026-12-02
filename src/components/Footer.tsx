import Link from "next/link";
import { Github, Linkedin, Instagram, Youtube, Mail, MapPin, ArrowUpRight } from "lucide-react";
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
    <footer className="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 backdrop-blur-xl">
      {/* Subtle Top Orange Gradient Accent */}
      <div
        aria-hidden="true"
        className="ignite-section-divider absolute inset-x-0 top-0"
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <BrandLogo size={46} src={settings.logoUrl} className="border-[#FF6B2C]/55" />
              <div>
                <p className="font-heading text-base font-bold text-[var(--text-primary)]">
                  {settings.clubName}
                </p>
                <p className="font-mono text-xs font-medium text-[#FF6B2C]">
                  {settings.tagline}
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              Student-led engineering, software, AI/ML, and innovation community at{" "}
              <span className="font-medium text-[var(--text-primary)]">{settings.collegeName}</span>.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {socials.github && (
                <a
                  href={socials.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition hover:-translate-y-0.5 hover:border-[#FF6B2C]/60 hover:text-[#FF6B2C]"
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition hover:-translate-y-0.5 hover:border-[#FF6B2C]/60 hover:text-[#FF6B2C]"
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition hover:-translate-y-0.5 hover:border-[#FF6B2C]/60 hover:text-[#FF6B2C]"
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition hover:-translate-y-0.5 hover:border-[#FF6B2C]/60 hover:text-[#FF6B2C]"
                >
                  <Youtube className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Platform */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] font-semibold tracking-widest text-[var(--text-primary)] uppercase">
              Platform
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm text-[var(--text-secondary)]">
              <li><Link href="/about" className="transition hover:text-[#FF6B2C]">About IGNITE</Link></li>
              <li><Link href="/events" className="transition hover:text-[#FF6B2C]">Events &amp; Hackathons</Link></li>
              <li><Link href="/projects" className="transition hover:text-[#FF6B2C]">Project Showcase</Link></li>
              <li><Link href="/learning-hub" className="transition hover:text-[#FF6B2C]">Learning Hub</Link></li>
              <li><Link href="/leaderboard" className="transition hover:text-[#FF6B2C]">Leaderboard</Link></li>
            </ul>
          </div>

          {/* Community */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] font-semibold tracking-widest text-[var(--text-primary)] uppercase">
              Community
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm text-[var(--text-secondary)]">
              <li><Link href="/team" className="transition hover:text-[#FF6B2C]">Team Directory</Link></li>
              <li><Link href="/gallery" className="transition hover:text-[#FF6B2C]">Visual Gallery</Link></li>
              <li><Link href="/join" className="transition hover:text-[#FF6B2C]">Become a Member</Link></li>
              <li><Link href="/login" className="transition hover:text-[#FF6B2C]">Member Login</Link></li>
              <li><Link href="/contact" className="transition hover:text-[#FF6B2C]">Contact Us</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-semibold tracking-widest text-[var(--text-primary)] uppercase">
              Institution &amp; Contact
            </h3>
            <div className="mt-3.5 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/70 p-4 text-xs text-[var(--text-secondary)]">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B2C]" />
                <span>{settings.collegeAddress}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#FFB347]" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] hover:text-[#FF6B2C]"
                >
                  {settings.contactEmail}
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row">
          <p className="text-center sm:text-left">
            &copy; {year} {settings.clubName} &bull; {settings.collegeName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="transition hover:text-[var(--text-primary)]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-[var(--text-primary)]">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
