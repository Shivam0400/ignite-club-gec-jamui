"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowRight, ShieldCheck, LayoutDashboard } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InstallAppButton } from "@/components/PwaInstallPrompt";
import { NavigationProgress, ScrollProgressBar } from "@/components/MotionPrimitives";
import { cn } from "@/lib/utils";
import { isAdminPortalRole } from "@/lib/rbac";

interface NavbarProps {
  logoUrl?: string;
  clubName?: string;
  user?: {
    id: string;
    email: string;
    role: string;
    fullName: string;
  } | null;
}

const CENTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/events", label: "Events" },
  { href: "/projects", label: "Projects" },
  { href: "/learning-hub", label: "Learning Hub" },
  { href: "/team", label: "Team" },
  { href: "/gallery", label: "Gallery" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export function Navbar({
  logoUrl = "/images/ignite-logo.jpg",
  clubName = "IGNITE",
  user,
}: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <NavigationProgress />
      <ScrollProgressBar />
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-200",
          scrolled
            ? "border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/92 shadow-lg shadow-black/25 backdrop-blur-md"
            : "border-b border-[var(--border-subtle)]/45 bg-[var(--bg-primary)]/85 backdrop-blur-sm"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Official Logo */}
          <Link href="/" className="group flex shrink-0 items-center gap-2.5 focus:outline-none">
            <div className="rounded-full p-0.5 transition-transform duration-200 group-hover:scale-105">
              <BrandLogo size={38} src={logoUrl} priority className="border border-[#22D3EE]/70" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-heading text-sm font-bold tracking-wider text-[var(--text-primary)] sm:text-base">
                {clubName.includes("IGNITE") ? "IGNITE" : clubName}
              </span>
              <span className="mt-0.5 font-mono text-[9.5px] font-semibold tracking-[0.18em] text-[#22D3EE] uppercase">
                GEC Jamui
              </span>
            </div>
          </Link>

          {/* Center Navigation Pill */}
          <nav
            className="hidden items-center gap-0.5 rounded-full border border-[var(--border-subtle)]/80 bg-[var(--bg-secondary)]/85 px-1.5 py-1 xl:flex"
            aria-label="Main navigation"
          >
            {CENTER_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#22D3EE]/45 bg-gradient-to-r from-[#06B6D4]/20 to-[#8B5CF6]/20"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Compact Nav for lg screens (1024px - 1279px) */}
          <nav className="hidden items-center gap-1 lg:flex xl:hidden" aria-label="Main navigation">
            {CENTER_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-[#FF6B2C]/15 text-[#FF6B2C]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions + Theme Toggle */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <InstallAppButton />
            <ThemeToggle />
            {user ? (
              <>
                {isAdminPortalRole(user.role) && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF6B2C]/40 bg-[#FF6B2C]/10 px-3 py-1.5 text-xs font-semibold text-[#FFB347] transition hover:bg-[#FF6B2C]/20"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}
                <Link href="/dashboard" className="btn-ignite-primary px-3.5 py-1.5 text-xs">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Portal
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg border border-transparent px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  Login
                </Link>
                <Link href="/join" className="btn-ignite-primary group px-4 py-2 text-xs">
                  Join IGNITE
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] transition hover:border-[#FF6B2C]/60"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/98 backdrop-blur-xl lg:hidden"
            >
              <div className="space-y-1 px-4 py-4">
                <div className="grid grid-cols-2 gap-1.5">
                  {[...CENTER_LINKS, { href: "/contact", label: "Contact" }].map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                          active
                            ? "border border-[#FF6B2C]/35 bg-[#FF6B2C]/15 text-[#FF6B2C]"
                            : "border border-transparent bg-[var(--bg-card)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3">
                  {user ? (
                    <>
                      <Link
                        href="/dashboard"
                        className="btn-ignite-primary px-4 py-2.5 text-sm"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Member Portal
                      </Link>
                      {isAdminPortalRole(user.role) && (
                        <Link
                          href="/admin"
                          className="btn-ignite-secondary px-4 py-2.5 text-sm text-[#FFB347]"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      )}
                    </>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link href="/login" className="btn-ignite-secondary px-4 py-2.5 text-sm">
                        Login
                      </Link>
                      <Link href="/join" className="btn-ignite-primary px-4 py-2.5 text-sm">
                        Join IGNITE
                      </Link>
                    </div>
                  )}
                  <InstallAppButton className="w-full py-2.5 text-sm" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
