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
      {/* Outer Glowing Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-br from-[#FF6B2C]/20 via-transparent to-[#FFB347]/15 blur-2xl"
      />

      {/* Primary HUD Container */}
      <div className="dark-surface relative overflow-hidden rounded-2xl border border-[#263548] bg-[#0B101C]/95 p-4 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-5">
        {/* Top System Telemetry Strip */}
        <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22C55E]" />
            </span>
            <span className="font-mono text-[10px] tracking-widest text-[#94A3B8] uppercase">
              IGNITE.CORE // GEC_JAMUI
            </span>
          </div>
          <span className="rounded-md border border-[#FF6B2C]/35 bg-[#FF6B2C]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FFB347]">
            LIVE PLATFORM
          </span>
        </div>

        {/* Centerpiece Core + Geometric Orbital Frame */}
        <div className="relative mb-4 overflow-hidden rounded-xl border border-[#1E293B] bg-gradient-to-br from-[#0F172A] via-[#080B12] to-[#121C2A] p-4">
          <div className="dot-matrix-bg pointer-events-none absolute inset-0 opacity-60" />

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
                  stroke="rgba(255, 107, 44, 0.35)"
                  strokeWidth="1"
                  strokeDasharray="6 6"
                />
                <circle cx="60" cy="6" r="3" fill="#FF6B2C" />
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
                  stroke="rgba(255, 179, 71, 0.25)"
                  strokeWidth="1"
                  strokeDasharray="14 8"
                />
              </svg>
              <div className="orange-glow-ring rounded-full p-1">
                <BrandLogo size={76} src={logoUrl} priority className="border-2 border-[#FF6B2C]/80" />
              </div>
            </div>

            {/* Right Core Diagnostics */}
            <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-[#FFB347] uppercase">
                <Flame className="h-3.5 w-3.5 text-[#FF6B2C]" /> Innovation Architecture
              </div>
              <p className="font-heading text-base font-bold text-[#F8FAFC]">
                Campus Engineering Ecosystem
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-lg border border-[#1E293B] bg-[#080B12]/80 px-2.5 py-1.5">
                  <p className="font-mono text-[9px] text-[#64748B] uppercase">DOMAINS</p>
                  <p className="font-heading text-sm font-bold text-[#F8FAFC]">8 Core Wings</p>
                </div>
                <div className="rounded-lg border border-[#1E293B] bg-[#080B12]/80 px-2.5 py-1.5">
                  <p className="font-mono text-[9px] text-[#64748B] uppercase">LEARNING TRACKS</p>
                  <p className="font-heading text-sm font-bold text-[#FFB347]">16 Curricula</p>
                </div>
              </div>
            </div>
          </div>

          {/* Micro Feature Pills */}
          <div className="relative mt-3.5 flex flex-wrap gap-1.5 border-t border-[#1E293B]/80 pt-3">
            {[
              { icon: Cpu, label: "AI/ML & Systems" },
              { icon: GitBranch, label: "Open Source" },
              { icon: Zap, label: "Hackathons" },
              { icon: ShieldCheck, label: "Verified Certs" },
            ].map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1 rounded-md border border-[#263548]/90 bg-[#080B12]/90 px-2 py-1 font-mono text-[10px] text-[#CBD5E1]"
              >
                <item.icon className="h-3 w-3 text-[#FF6B2C]" />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive CLI Module */}
        <HeroTerminal />

        {/* Subtle Telemetry Footer inside HUD */}
        <div className="mt-3 flex items-center justify-between px-1 font-mono text-[10px] text-[#64748B]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-[#FF6B2C]" />
            Verified Registry: {liveCounts.projectsBuilt} Projects &bull; {liveCounts.eventsConducted} Events
          </span>
          <span className="hidden text-[#94A3B8] sm:inline">v2.0 // HUD</span>
        </div>
      </div>
    </motion.div>
  );
}
