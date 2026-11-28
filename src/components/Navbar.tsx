"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowRight, ShieldCheck, LayoutDashboard } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ScrollProgressBar } from "@/components/MotionPrimitives";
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
    const onScroll = () => setScrolled(window.scrollY > 24);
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
      <ScrollProgressBar />
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300",
          scrolled
            ? "border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 shadow-lg backdrop-blur-xl"
            : "border-b border-transparent bg-[var(--bg-primary)]/65 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Official Logo */}
          <Link href="/" className="group flex items-center gap-3 focus:outline-none">
            <BrandLogo
              size={42}
              src={logoUrl}
              priority
              className="transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="font-heading text-base font-bold tracking-wider text-[var(--text-primary)] sm:text-lg">
                {clubName.includes("IGNITE") ? "IGNITE" : clubName}
              </span>
              <span className="font-mono text-[10px] tracking-widest text-[#FF6B2C] uppercase">
                GEC Jamui
              </span>
            </div>
          </Link>

          {/* Center Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {CENTER_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#FFB347]"
                    />
                  )}
                </Link>
              );
            })}
            <Link
              href="/gallery"
              className={cn(
                "relative px-3 py-2 text-sm font-medium transition-colors",
                isActive("/gallery")
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              Gallery
            </Link>
            <Link
              href="/leaderboard"
              className={cn(
                "relative px-3 py-2 text-sm font-medium transition-colors",
                isActive("/leaderboard")
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              Leaderboard
            </Link>
          </nav>

          {/* Right Actions + Theme Toggle */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <ThemeToggle />
            {user ? (
              <>
                {isAdminPortalRole(user.role) && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF6B2C]/40 bg-[#FF6B2C]/10 px-3 py-2 text-xs font-semibold text-[#FFB347] transition hover:bg-[#FF6B2C]/20"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#FF6B2C] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#FF6B2C]/20 transition hover:bg-[#ff7d45]"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Portal
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  Login
                </Link>
                <Link
                  href="/join"
                  className="group inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B2C] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#FF6B2C]/20 transition hover:bg-[#ff7d45]"
                >
                  Join IGNITE
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)]"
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
              className="overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] lg:hidden"
            >
              <div className="space-y-1 px-4 py-4">
                {[
                  ...CENTER_LINKS,
                  { href: "/gallery", label: "Gallery" },
                  { href: "/leaderboard", label: "Leaderboard" },
                  { href: "/contact", label: "Contact" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "block rounded-lg px-3.5 py-2.5 text-sm font-medium transition",
                      isActive(item.href)
                        ? "bg-[#FF6B2C]/15 text-[#FF6B2C]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-4">
                  {user ? (
                    <>
                      <Link
                        href="/dashboard"
                        className="flex items-center justify-center gap-2 rounded-lg bg-[#FF6B2C] px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Member Portal
                      </Link>
                      {isAdminPortalRole(user.role) && (
                        <Link
                          href="/admin"
                          className="flex items-center justify-center gap-2 rounded-lg border border-[#FF6B2C]/40 bg-[var(--bg-card)] px-4 py-2.5 text-sm font-semibold text-[#FFB347]"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      )}
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-center text-sm font-medium text-[var(--text-primary)]"
                      >
                        Login
                      </Link>
                      <Link
                        href="/join"
                        className="rounded-lg bg-[#FF6B2C] px-4 py-2.5 text-center text-sm font-semibold text-white"
                      >
                        Join IGNITE
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
