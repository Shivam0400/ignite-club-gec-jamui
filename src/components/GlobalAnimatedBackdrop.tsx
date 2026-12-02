"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "@/components/Providers";
import { cn } from "@/lib/utils";

export function GlobalAnimatedBackdrop({ subtle = false }: { subtle?: boolean }) {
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

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      hueIndex: number;
      phase: number;
    }

    let particles: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const areaCount = Math.floor((width * height) / 28000);
      const count = subtle
        ? Math.min(28, Math.max(14, Math.floor(areaCount * 0.6)))
        : Math.min(54, Math.max(22, areaCount));

      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: i % 5 === 0 ? 2.6 : i % 2 === 0 ? 1.8 : 1.3,
        hueIndex: i % 3,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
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
    const darkPalette = ["34, 211, 238", "168, 85, 247", "236, 72, 153"]; // Cyan, Violet, Magenta
    const lightPalette = ["2, 132, 199", "124, 58, 237", "219, 39, 119"];
    const palette = isDark ? darkPalette : lightPalette;
    const baseOpacity = subtle ? (isDark ? 0.5 : 0.35) : isDark ? 0.85 : 0.6;

    let frameTick = 0;
    const tick = () => {
      frameTick += 0.02;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        const pulse = 0.72 + Math.sin(frameTick + a.phase) * 0.28;
        const rgbA = palette[a.hueIndex];

        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 155) {
            const alpha = (1 - dist / 155) * (isDark ? 0.22 : 0.16) * baseOpacity;
            ctx.strokeStyle = `rgba(${rgbA}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 185) {
          const alpha = (1 - md / 185) * 0.45 * baseOpacity;
          ctx.strokeStyle = `rgba(${palette[0]}, ${alpha})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = `rgba(${rgbA}, ${0.8 * pulse * baseOpacity})`;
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
  }, [prefersReduced, theme, subtle]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Perspective Cyber Mesh */}
      <div
        className={cn(
          "tech-grid-bg absolute inset-0",
          subtle ? "opacity-25" : "opacity-45"
        )}
      />

      {/* Animated Flowing Multi-Color Aurora Orbs */}
      <div
        className={cn(
          "aurora-orb-1 absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full blur-[130px]",
          subtle ? "opacity-30" : "opacity-65"
        )}
        style={{
          background:
            "radial-gradient(circle, rgba(6, 182, 212, 0.34) 0%, rgba(139, 92, 246, 0.14) 55%, transparent 75%)",
        }}
      />
      <div
        className={cn(
          "aurora-orb-2 absolute top-[28%] -right-32 h-[560px] w-[560px] rounded-full blur-[140px]",
          subtle ? "opacity-30" : "opacity-65"
        )}
        style={{
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.36) 0%, rgba(236, 72, 153, 0.16) 55%, transparent 75%)",
        }}
      />
      <div
        className={cn(
          "aurora-orb-3 absolute -bottom-36 left-1/3 h-[500px] w-[620px] -translate-x-1/2 rounded-full blur-[140px]",
          subtle ? "opacity-25" : "opacity-60"
        )}
        style={{
          background:
            "radial-gradient(circle, rgba(236, 72, 153, 0.28) 0%, rgba(6, 182, 212, 0.14) 55%, transparent 75%)",
        }}
      />

      {/* Subtle Scanning Neon Horizon Sweep */}
      {!prefersReduced && !subtle && (
        <div className="cyber-scanline absolute inset-x-0 h-32 opacity-30" />
      )}

      {/* Interactive Canvas Constellation */}
      {!prefersReduced && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}
