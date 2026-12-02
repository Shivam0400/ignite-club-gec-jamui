"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  Code2,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { GlobalAnimatedBackdrop } from "@/components/GlobalAnimatedBackdrop";
import { NavigationProgress } from "@/components/MotionPrimitives";
import { cn } from "@/lib/utils";
import { isAdminPortalRole } from "@/lib/rbac";

interface PortalShellProps {
  user: {
    id: string;
    email: string;
    role: string;
    roleDisplayName: string;
    status: string;
    mustChangePassword: boolean;
    profile: { fullName: string; avatarUrl: string | null } | null;
  };
  unreadCount?: number;
  children: React.ReactNode;
}

const MEMBER_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/events", label: "My Events", icon: Calendar },
  { href: "/dashboard/projects", label: "Projects", icon: Code2 },
  { href: "/dashboard/resources", label: "Learning", icon: BookOpen },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/certificates", label: "Certificates", icon: Award },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function PortalShell({ user, unreadCount = 0, children }: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-5">
        <Link href="/" className="flex items-center gap-3 px-2">
          <BrandLogo size={38} className="border-[#FF6B2C]/60" />
          <div>
            <p className="font-heading text-sm font-bold text-[var(--text-primary)]">
              IGNITE Portal
            </p>
            <p className="font-mono text-[10px] tracking-widest text-[#FF6B2C] uppercase">
              GEC Jamui
            </p>
          </div>
        </Link>

        <nav className="space-y-1">
          {MEMBER_NAV.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                  active
                    ? "border border-[#FF6B2C]/35 bg-[#FF6B2C]/15 text-[#FF6B2C]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                )}
              >
                <span className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.href === "/dashboard/notifications" && unreadCount > 0 && (
                  <span className="rounded-full bg-[#FF6B2C] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {isAdminPortalRole(user.role) && (
          <div className="border-t border-[var(--border-subtle)] pt-4">
            <Link
              href="/admin"
              className="flex items-center gap-2.5 rounded-xl border border-[#FFB347]/40 bg-[#FFB347]/10 px-3.5 py-2.5 text-xs font-semibold text-[#FFB347] transition hover:bg-[#FFB347]/20"
            >
              <ShieldCheck className="h-4 w-4" />
              Switch to Admin Portal
            </Link>
          </div>
        )}
      </div>

      <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs text-[var(--text-secondary)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          <Home className="h-4 w-4" /> Public Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs text-[#EF4444] transition hover:bg-[#EF4444]/10"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <NavigationProgress />
      <GlobalAnimatedBackdrop subtle />
      {/* Desktop Sidebar */}
      <aside className="relative z-10 hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-xl lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/90 px-4 backdrop-blur-xl lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 text-[var(--text-primary)] lg:hidden"
              aria-label="Open portal menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="font-mono text-xs text-[var(--text-secondary)]">
              ROLE: <span className="font-semibold text-[#FFB347]">{user.role}</span> &bull; STATUS:{" "}
              <span className={user.status === "ACTIVE" ? "text-[#22C55E]" : "text-[#F59E0B]"}>
                {user.status}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/dashboard/notifications"
              className="relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 text-[var(--text-secondary)] transition hover:border-[#FF6B2C]/50 hover:text-[var(--text-primary)]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#FF6B2C]" />
              )}
            </Link>
            <span className="hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] sm:inline">
              {user.profile?.fullName || user.email}
            </span>
          </div>
        </header>

        {user.mustChangePassword && (
          <div className="border-b border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-2.5 text-xs text-[#FFB347] lg:px-8">
            Security Notice: Please change your initial password in{" "}
            <Link href="/dashboard/settings" className="font-bold underline">
              Settings
            </Link>
            .
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-7">{children}</main>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-xs lg:hidden"
          >
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              className="relative h-full w-64 overflow-y-auto border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute top-3 right-3 rounded-lg p-1.5 text-[var(--text-secondary)]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
              {navContent}
            </motion.aside>
            <div className="flex-1" onClick={() => setMobileOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
