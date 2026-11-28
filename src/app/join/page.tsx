import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2, Rocket, ShieldCheck, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

export const metadata: Metadata = {
  title: "Join IGNITE",
  description:
    "Become a member of IGNITE Technical & Innovation Club at Government Engineering College, Jamui.",
};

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
      <section className="relative border-b border-[#263548] bg-[#080B12] py-16 sm:py-24">
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35" />
        <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#FF6B2C] uppercase">
            Membership — Government Engineering College, Jamui
          </span>
          <h1 className="mt-3 font-heading text-4xl font-bold text-[#F8FAFC] sm:text-5xl">
            Join IGNITE Technical &amp; Innovation Club
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#A1AFC0]">
            Open to motivated students across all branches and years at GEC Jamui who want to learn deeply, build collaboratively, and ship impactful technology.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#FF6B2C]/25 hover:bg-[#ff7d45]"
            >
              Create Member Account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#263548] bg-[#121C2A] px-7 py-3.5 text-sm font-semibold text-[#F8FAFC]"
            >
              Already a Member? Sign In
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2">
          {benefits.map((b) => (
            <div key={b.title} className="ignite-card rounded-2xl p-6">
              <b.icon className="h-7 w-7 text-[#FF6B2C]" />
              <h2 className="mt-4 font-heading text-xl font-semibold text-[#F8FAFC]">{b.title}</h2>
              <p className="mt-2 text-sm text-[#A1AFC0]">{b.desc}</p>
            </div>
          ))}
        </div>

        <div className="ignite-card mt-10 rounded-2xl p-8">
          <h2 className="font-heading text-2xl font-bold text-[#F8FAFC]">How Membership Works</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              "1. Register with your college email, department, roll number, and skills.",
              "2. Verify your email address and complete your developer profile.",
              "3. Register for workshops & hackathons, submit projects, and earn leaderboard points.",
            ].map((step) => (
              <div key={step} className="flex items-start gap-3 rounded-xl border border-[#263548] bg-[#080B12] p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#22C55E]" />
                <p className="text-sm text-[#A1AFC0]">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
