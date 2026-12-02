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
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastDraw = 0;
    const mouse = { x: -9999, y: -9999 };

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      hueIndex: number;
    }

    let particles: Particle[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = width;
      canvas.height = height;

      // Lean particle count keeps O(N^2) line checks super cheap (~400 checks max)
      const count = subtle ? 14 : width < 768 ? 16 : 26;

      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: i % 4 === 0 ? 2.4 : 1.5,
        hueIndex: i % 3,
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
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave, { passive: true });

    const isDark = theme === "dark";
    const palette = isDark
      ? ["34, 211, 238", "168, 85, 247", "236, 72, 153"]
      : ["2, 132, 199", "124, 58, 237", "219, 39, 119"];
    const baseOpacity = subtle ? (isDark ? 0.48 : 0.34) : isDark ? 0.8 : 0.55;
    const maxDistSq = 155 * 155;
    const mouseDistSq = 175 * 175;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;
      // Smooth ~30fps cap halves GPU/CPU budget with indistinguishable motion
      if (now - lastDraw < 32) return;
      lastDraw = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        const rgbA = palette[a.hueIndex];

        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const alpha = (1 - Math.sqrt(distSq) / 155) * (isDark ? 0.22 : 0.16) * baseOpacity;
            ctx.strokeStyle = `rgba(${rgbA}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const mDistSq = mdx * mdx + mdy * mdy;
        if (mDistSq < mouseDistSq) {
          const alpha = (1 - Math.sqrt(mDistSq) / 175) * 0.42 * baseOpacity;
          ctx.strokeStyle = `rgba(${palette[0]}, ${alpha})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = `rgba(${rgbA}, ${0.78 * baseOpacity})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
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

      {/* Pre-softened Pure Radial Gradients (Zero expensive CSS blur filter repaint!) */}
      <div
        className={cn(
          "aurora-orb-1 absolute -top-40 -left-32 h-[640px] w-[640px] will-change-transform",
          subtle ? "opacity-35" : "opacity-75"
        )}
        style={{
          background:
            "radial-gradient(closest-side, rgba(6, 182, 212, 0.24) 0%, rgba(139, 92, 246, 0.1) 52%, transparent 100%)",
        }}
      />
      <div
        className={cn(
          "aurora-orb-2 absolute top-[22%] -right-40 h-[700px] w-[700px] will-change-transform",
          subtle ? "opacity-35" : "opacity-75"
        )}
        style={{
          background:
            "radial-gradient(closest-side, rgba(139, 92, 246, 0.25) 0%, rgba(236, 72, 153, 0.12) 52%, transparent 100%)",
        }}
      />
      <div
        className={cn(
          "aurora-orb-3 absolute -bottom-44 left-1/2 h-[620px] w-[780px] will-change-transform",
          subtle ? "opacity-30" : "opacity-65"
        )}
        style={{
          background:
            "radial-gradient(closest-side, rgba(236, 72, 153, 0.2) 0%, rgba(6, 182, 212, 0.1) 52%, transparent 100%)",
        }}
      />

      {/* Interactive Lightweight Constellation */}
      {!prefersReduced && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}
