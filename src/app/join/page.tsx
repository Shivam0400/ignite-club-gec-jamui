import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2, Rocket, ShieldCheck, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SpotlightCard } from "@/components/MotionPrimitives";
import { buildBreadcrumbJsonLd, buildPageMetadata, JsonLdScript } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Join IGNITE",
  description:
    "Become a member of IGNITE Technical & Innovation Club at Government Engineering College, Jamui.",
  path: "/join",
  keywords: ["Join IGNITE GEC Jamui", "IGNITE membership registration"],
});

export default function JoinPage() {
  const benefits = [
    {
      icon: Code2,
      title: "Build Real Engineering Projects",
      desc: "Work with student squads using Git, code reviews, and modern deployment stacks.",
    },
    {
      icon: Rocket,
      title: "Compete in Hackathons & Contests",
      desc: "Get team mentorship, prep sessions, and priority registration for campus sprints.",
    },
    {
      icon: Users,
      title: "Peer Mentorship & Roadmaps",
      desc: "Access curated learning paths across DSA, Web, AI/ML, App Dev, and Cybersecurity.",
    },
    {
      icon: ShieldCheck,
      title: "Verified Certificates & Portfolio",
      desc: "Earn verifiable event certificates, showcase approved projects, and climb the leaderboard.",
    },
  ];

  return (
    <PublicShell>
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Join IGNITE", path: "/join" },
        ])}
      />
      <PageHeroBanner
        eyebrow="Membership — Government Engineering College, Jamui"
        title="Join IGNITE Technical &"
        highlight="Innovation Club"
        description="Open to motivated students across all branches and years at GEC Jamui who want to learn deeply, build collaboratively, and ship impactful technology."
        breadcrumbLabel="Join IGNITE"
        rightSlot={
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link href="/register" className="btn-ignite-primary px-6 py-3 text-xs sm:text-sm">
              Create Member Account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="btn-ignite-secondary px-5 py-3 text-xs sm:text-sm">
              Already a Member? Sign In
            </Link>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b, idx) => (
            <SpotlightCard key={b.title} className="group rounded-2xl p-5 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/12 text-[#FF6B2C] transition group-hover:bg-[#FF6B2C] group-hover:text-white">
                  <b.icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                  0{idx + 1}
                </span>
              </div>
              <h2 className="mt-4 font-heading text-lg font-bold text-[var(--text-primary)]">
                {b.title}
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{b.desc}</p>
            </SpotlightCard>
          ))}
        </div>

        <SpotlightCard className="rounded-2xl p-6 sm:p-8">
          <h2 className="font-heading text-2xl font-bold text-[var(--text-primary)]">
            How Membership Works
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              "1. Register with your college email, department, roll number, and skills.",
              "2. Verify your email address and complete your developer profile.",
              "3. Register for workshops & hackathons, submit projects, and earn leaderboard points.",
            ].map((step) => (
              <div
                key={step}
                className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/75 p-4"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#22C55E]" />
                <p className="text-sm text-[var(--text-secondary)]">{step}</p>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>
    </PublicShell>
  );
}
