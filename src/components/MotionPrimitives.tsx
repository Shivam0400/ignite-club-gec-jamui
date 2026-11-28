"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Terminal } from "lucide-react";
import { useTheme } from "@/components/Providers";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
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
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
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
  }, [inView, value]);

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
      className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-[#FF6B2C] via-[#FFB347] to-[#FF6B2C]"
    />
  );
}

export function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={cn("ignite-card spotlight-card", className)}
    >
      {children}
    </div>
  );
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

      const count = Math.min(42, Math.max(18, Math.floor((width * height) / 28000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: i % 5 === 0 ? 2.4 : 1.6,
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
    const nodeBase = isDark ? "rgba(161, 175, 192, 0.45)" : "rgba(71, 85, 105, 0.45)";

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        // Draw links between nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * (isDark ? 0.16 : 0.14);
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

        // Subtle interactive mouse connection
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 170) {
          const alpha = (1 - md / 170) * 0.35;
          ctx.strokeStyle = `rgba(255, 107, 44, ${alpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = a.accent ? "rgba(255, 107, 44, 0.72)" : nodeBase;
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
      className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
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

export function HeroTerminal() {
  const [tab, setTab] = useState<keyof typeof TERMINAL_TABS>("status");
  const current = TERMINAL_TABS[tab];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.65 }}
      className="mx-auto mt-12 w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0B101B] text-left shadow-2xl shadow-black/40"
    >
      {/* Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0F172A] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]/80" />
          <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#94A3B8]">
            <Terminal className="h-3 w-3 text-[#FF6B2C]" /> ignite-cli
          </span>
        </div>
        <div className="flex gap-1">
          {(["status", "stack", "workflow"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "rounded-md px-2.5 py-1 font-mono text-[10px] uppercase transition",
                tab === t
                  ? "bg-[#FF6B2C] text-white"
                  : "text-[#94A3B8] hover:bg-[#1E293B] hover:text-white"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Body (intentionally dark console surface in both light & dark modes) */}
      <div className="terminal-surface p-4 font-mono text-xs sm:p-5">
        <p className="flex items-center gap-2 text-[#94A3B8]">
          <span className="text-[#22C55E]">➜</span>
          <span className="text-[#F8FAFC]">{current.cmd}</span>
          <span className="inline-block h-3.5 w-1.5 animate-pulse bg-[#FF6B2C]" />
        </p>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-3 space-y-1.5"
          >
            {current.lines.map((line, i) => (
              <motion.div
                key={line.key}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.22, delay: i * 0.05 }}
                className="flex flex-col gap-0.5 sm:flex-row sm:gap-3"
              >
                <span className="w-28 shrink-0 text-[#64748B]">{line.key}:</span>
                <span className={line.accent ? "text-[#FFB347]" : "text-[#E2E8F0]"}>
                  {line.val}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
