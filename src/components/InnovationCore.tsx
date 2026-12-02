"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Cpu, Flame, GitBranch, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { HeroTerminal } from "@/components/MotionPrimitives";

interface InnovationCoreProps {
  logoUrl: string;
  liveCounts: {
    activeMembers: number;
    eventsConducted: number;
    projectsBuilt: number;
    workshopsOrganized: number;
  };
}

export function InnovationCore({ logoUrl, liveCounts }: InnovationCoreProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      {/* Outer Multi-Hue Aurora Halo (pure radial gradient, zero CSS blur cost) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-3xl opacity-80"
        style={{
          background:
            "radial-gradient(closest-side, rgba(6, 182, 212, 0.16), rgba(139, 92, 246, 0.12) 55%, transparent 100%)",
        }}
      />

      {/* Primary HUD Container */}
      <div className="dark-surface relative overflow-hidden rounded-2xl border border-[#2A3B66] bg-[#080E22]/94 p-4 shadow-2xl shadow-black/65 sm:p-5">
        {/* Top Iridescent Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#06B6D4] via-[#A855F7] to-[#EC4899]"
        />

        {/* Top System Telemetry Strip */}
        <div className="mb-4 flex items-center justify-between border-b border-[#1E2949] pb-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22D3EE] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22D3EE]" />
            </span>
            <span className="font-mono text-[10px] tracking-widest text-[#94A3B8] uppercase">
              IGNITE.CORE // GEC_JAMUI
            </span>
          </div>
          <span className="rounded-md border border-[#A855F7]/45 bg-gradient-to-r from-[#06B6D4]/15 to-[#A855F7]/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#22D3EE]">
            LIVE PLATFORM
          </span>
        </div>

        {/* Centerpiece Core + Geometric Orbital Frame */}
        <div className="relative mb-4 overflow-hidden rounded-xl border border-[#243258] bg-gradient-to-br from-[#0F1734] via-[#070B19] to-[#131938] p-4">
          <div className="dot-matrix-bg pointer-events-none absolute inset-0 opacity-65" />

          <div className="relative flex flex-col items-center gap-4 sm:flex-row">
            {/* Orbital Logo Core */}
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 120 120"
                className="orbit-spin-slow pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="rgba(34, 211, 238, 0.45)"
                  strokeWidth="1.2"
                  strokeDasharray="6 6"
                />
                <circle cx="60" cy="6" r="3.2" fill="#22D3EE" />
              </svg>
              <svg
                viewBox="0 0 120 120"
                className="orbit-spin-reverse pointer-events-none absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)]"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="rgba(236, 72, 153, 0.38)"
                  strokeWidth="1.1"
                  strokeDasharray="14 8"
                />
                <circle cx="60" cy="108" r="2.8" fill="#EC4899" />
              </svg>
              <div className="orange-glow-ring rounded-full p-1">
                <BrandLogo size={76} src={logoUrl} priority className="border-2 border-[#22D3EE]/80" />
              </div>
            </div>

            {/* Right Core Diagnostics */}
            <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-[#E879F9] uppercase">
                <Flame className="h-3.5 w-3.5 text-[#22D3EE]" /> Innovation Architecture
              </div>
              <p className="font-heading text-base font-bold text-[#F8FAFC]">
                Campus Engineering Ecosystem
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-lg border border-[#06B6D4]/30 bg-[#050814]/80 px-2.5 py-1.5">
                  <p className="font-mono text-[9px] text-[#94A3B8] uppercase">DOMAINS</p>
                  <p className="font-heading text-sm font-bold text-[#22D3EE]">8 Core Wings</p>
                </div>
                <div className="rounded-lg border border-[#A855F7]/30 bg-[#050814]/80 px-2.5 py-1.5">
                  <p className="font-mono text-[9px] text-[#94A3B8] uppercase">LEARNING TRACKS</p>
                  <p className="font-heading text-sm font-bold text-[#E879F9]">16 Curricula</p>
                </div>
              </div>
            </div>
          </div>

          {/* Micro Feature Pills */}
          <div className="relative mt-3.5 flex flex-wrap gap-1.5 border-t border-[#1E2949] pt-3">
            {[
              { icon: Cpu, label: "AI/ML & Systems", color: "text-[#22D3EE]" },
              { icon: GitBranch, label: "Open Source", color: "text-[#A855F7]" },
              { icon: Zap, label: "Hackathons", color: "text-[#EC4899]" },
              { icon: ShieldCheck, label: "Verified Certs", color: "text-[#34D399]" },
            ].map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1 rounded-md border border-[#253559] bg-[#050814]/90 px-2 py-1 font-mono text-[10px] text-[#E2E8F0]"
              >
                <item.icon className={`h-3 w-3 ${item.color}`} />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive CLI Module */}
        <HeroTerminal />

        {/* Subtle Telemetry Footer inside HUD */}
        <div className="mt-3 flex items-center justify-between px-1 font-mono text-[10px] text-[#94A3B8]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-[#22D3EE]" />
            Verified Registry: {liveCounts.projectsBuilt} Projects &bull; {liveCounts.eventsConducted} Events
          </span>
          <span className="hidden text-[#E879F9] sm:inline">v2.0 // HUD</span>
        </div>
      </div>
    </motion.div>
  );
}
