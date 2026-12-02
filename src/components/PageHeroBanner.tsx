"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { CyberHeadingDecor } from "@/components/MotionPrimitives";
import { cn } from "@/lib/utils";

interface PageHeroBannerProps {
  eyebrow: string;
  title: string;
  highlight?: string;
  description: string;
  breadcrumbLabel: string;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function PageHeroBanner({
  eyebrow,
  title,
  highlight,
  description,
  breadcrumbLabel,
  rightSlot,
  className,
}: PageHeroBannerProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 py-8 sm:py-11",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 h-80 w-[440px] -translate-x-1/2"
        style={{
          background: "radial-gradient(closest-side, rgba(6, 182, 212, 0.14), transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-56 w-80"
        style={{
          background: "radial-gradient(closest-side, rgba(168, 85, 247, 0.14), transparent 100%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]"
        >
          <Link href="/" className="inline-flex items-center gap-1 transition hover:text-[#22D3EE]">
            <Home className="h-3 w-3" /> Home
          </Link>
          <ChevronRight className="h-3 w-3 opacity-60" />
          <span className="font-semibold text-[#22D3EE]">{breadcrumbLabel}</span>
        </nav>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0.9, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#06B6D4]/40 bg-gradient-to-r from-[#06B6D4]/12 to-[#8B5CF6]/12 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-[#22D3EE] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]" />
              {eyebrow}
            </div>
            <div className="mt-3.5">
              <CyberHeadingDecor>
                <h1 className="cyber-heading-glow font-display text-2xl leading-tight font-extrabold tracking-wider text-[var(--text-primary)] sm:text-4xl lg:text-[42px]">
                  {title}
                  {highlight && <span className="text-gradient-ignite"> {highlight}</span>}
                </h1>
              </CyberHeadingDecor>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {description}
            </p>
          </motion.div>

          {rightSlot && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="shrink-0"
            >
              {rightSlot}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
