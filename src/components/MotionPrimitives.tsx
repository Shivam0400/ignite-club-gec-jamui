"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Terminal } from "lucide-react";
import { useTheme } from "@/components/Providers";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 10,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.02, margin: "80px" }}
      transition={{ duration: 0.26, delay: Math.min(delay, 0.14), ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function CyberHeadingDecor({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative inline-block max-w-full", className)}>
      {/* Cyber vertical laser lines + glowing nodes */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 left-[6%] h-7 w-[1.5px] bg-gradient-to-b from-transparent via-[#22D3EE] to-[#A855F7] opacity-80"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 right-[14%] h-9 w-[1.5px] bg-gradient-to-b from-[#EC4899] via-[#A855F7]/70 to-transparent opacity-75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2.5 left-[28%] h-6 w-[1.5px] bg-gradient-to-t from-transparent via-[#22D3EE]/80 to-transparent opacity-75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-[18%] h-1.5 w-1.5 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 -right-2 h-1.5 w-1.5 rounded-full bg-[#EC4899] shadow-[0_0_8px_#EC4899]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 right-[22%] h-1 w-1 rounded-full bg-[#A855F7]"
      />
      {children}
    </div>
  );
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  highlight,
  description,
  action,
  className,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)]/80 pb-5 sm:flex-row sm:items-end",
        className
      )}
    >
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.2em] text-[#22D3EE] uppercase">
          {index && (
            <span className="rounded border border-[#22D3EE]/40 bg-gradient-to-r from-[#06B6D4]/20 to-[#8B5CF6]/20 px-1.5 py-0.5 text-[10px] text-[#22D3EE]">
              {index}
            </span>
          )}
          <span>{eyebrow}</span>
        </div>
        <div className="mt-2.5">
          <CyberHeadingDecor>
            <h2 className="cyber-heading-glow font-display text-xl leading-tight font-extrabold tracking-wider text-[var(--text-primary)] sm:text-2xl lg:text-3xl">
              {title}
              {highlight && <span className="text-gradient-ignite"> {highlight}</span>}
            </h2>
          </CyberHeadingDecor>
        </div>
        {description && (
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-30px" });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;
    const start = 0;
    const duration = 900;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (value - start) * eased));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    const frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2.5px] origin-left bg-gradient-to-r from-[#06B6D4] via-[#8B5CF6] to-[#EC4899]"
    />
  );
}

export function NavigationProgress() {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    setNavigating(false);
  }, [pathname]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//") || anchor.target === "_blank") {
        return;
      }
      const nextPath = href.split("#")[0].split("?")[0];
      if (nextPath && nextPath !== pathname) {
        setNavigating(true);
      }
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, [pathname]);

  useEffect(() => {
    if (!navigating) return;
    const timer = setTimeout(() => setNavigating(false), 6000);
    return () => clearTimeout(timer);
  }, [navigating]);

  if (!navigating) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-[70] h-[3px] overflow-hidden bg-transparent"
    >
      <div className="h-full w-1/2 animate-[loading-slide_0.85s_ease-in-out_infinite] bg-gradient-to-r from-[#06B6D4] via-[#8B5CF6] to-[#EC4899]" />
    </div>
  );
}

export function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("ignite-card spotlight-card", className)}>{children}</div>;
}

export function TechCircuitCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();
  const { theme } = useTheme();

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };

    interface Node {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      accent: boolean;
    }

    let nodes: Node[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(44, Math.max(18, Math.floor((width * height) / 26000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: i % 5 === 0 ? 2.4 : 1.5,
        accent: i % 4 === 0,
      }));
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);

    const isDark = theme === "dark";
    const lineRgb = isDark ? "148, 163, 184" : "71, 85, 105";
    const nodeBase = isDark ? "rgba(161, 175, 192, 0.48)" : "rgba(71, 85, 105, 0.45)";

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * (isDark ? 0.18 : 0.14);
            ctx.strokeStyle =
              a.accent || b.accent
                ? `rgba(255, 107, 44, ${alpha * 1.45})`
                : `rgba(${lineRgb}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 170) {
          const alpha = (1 - md / 170) * 0.36;
          ctx.strokeStyle = `rgba(255, 107, 44, ${alpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = a.accent ? "rgba(255, 107, 44, 0.78)" : nodeBase;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, [prefersReduced, theme]);

  if (prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
    />
  );
}

const TERMINAL_TABS = {
  status: {
    cmd: "ignite status --campus gec-jamui",
    lines: [
      { key: "organization", val: "IGNITE Technical & Innovation Club", accent: false },
      { key: "institution", val: "Government Engineering College, Jamui", accent: false },
      { key: "tagline", val: '"Ignite ideas. Build the future."', accent: true },
      { key: "membership", val: "OPEN — Developers, Designers & Builders", accent: true },
    ],
  },
  stack: {
    cmd: "ignite wings --list",
    lines: [
      { key: "systems", val: "Competitive Programming • DSA • Cybersecurity", accent: false },
      { key: "product", val: "Full-Stack Web • Mobile App Engineering", accent: false },
      { key: "intelligence", val: "AI / Machine Learning • Data Science", accent: true },
      { key: "sprints", val: "Hackathons • Technical Workshops • Open Source", accent: true },
    ],
  },
  workflow: {
    cmd: "ignite build --pipeline",
    lines: [
      { key: "01.learn", val: "Structured beginner-to-advanced roadmaps", accent: false },
      { key: "02.collab", val: "Team Git workflows, reviews & mentorship", accent: false },
      { key: "03.ship", val: "Deploy projects & earn verified certificates", accent: true },
      { key: "04.rank", val: "Climb the verified contribution leaderboard", accent: true },
    ],
  },
} as const;

export function HeroTerminal({ className }: { className?: string }) {
  const [tab, setTab] = useState<keyof typeof TERMINAL_TABS>("status");
  const current = TERMINAL_TABS[tab];

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[#263548] bg-[#0B101B] text-left shadow-xl shadow-black/50",
        className
      )}
    >
      {/* Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0F172A] px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]/85" />
          <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#94A3B8]">
            <Terminal className="h-3 w-3 text-[#22D3EE]" /> ignite-cli
          </span>
        </div>
        <div className="flex gap-1">
          {(["status", "stack", "workflow"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "rounded-md px-2 py-0.5 font-mono text-[10px] uppercase transition",
                tab === t
                  ? "bg-gradient-to-r from-[#06B6D4] to-[#8B5CF6] text-white shadow-sm shadow-[#06B6D4]/30"
                  : "text-[#94A3B8] hover:bg-[#1E293B] hover:text-white"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Body */}
      <div className="terminal-surface p-3.5 font-mono text-[11.5px] sm:p-4">
        <p className="flex items-center gap-2 text-[#94A3B8]">
          <span className="text-[#22C55E]">➜</span>
          <span className="truncate text-[#F8FAFC]">{current.cmd}</span>
          <span className="inline-block h-3.5 w-1.5 shrink-0 animate-pulse bg-[#22D3EE]" />
        </p>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.18 }}
            className="mt-2.5 space-y-1.5"
          >
            {current.lines.map((line, i) => (
              <motion.div
                key={line.key}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: i * 0.04 }}
                className="flex flex-col gap-0.5 sm:flex-row sm:gap-2.5"
              >
                <span className="w-24 shrink-0 text-[#64748B]">{line.key}:</span>
                <span className={line.accent ? "text-[#22D3EE]" : "text-[#E2E8F0]"}>
                  {line.val}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
