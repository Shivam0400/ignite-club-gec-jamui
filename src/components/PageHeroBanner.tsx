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
        "relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] py-8 sm:py-11",
        className
      )}
    >
      <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 h-64 w-96 -translate-x-1/2 rounded-full bg-[#FF6B2C]/14 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-44 w-72 rounded-full bg-[#FFB347]/8 blur-[100px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-[#FF6B2C]">
            <Home className="h-3 w-3" /> Home
          </Link>
          <ChevronRight className="h-3 w-3 opacity-60" />
          <span className="text-[#FF6B2C]">{breadcrumbLabel}</span>
        </nav>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6B2C]/35 bg-[#FF6B2C]/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-[#FF6B2C] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C]" />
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
