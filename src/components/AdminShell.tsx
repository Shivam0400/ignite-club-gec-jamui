"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  BarChart3,
  BookOpen,
  Calendar,
  ClipboardList,
  Code2,
  FileEdit,
  Globe,
  Home,
  ImageIcon,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Settings,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { GlobalAnimatedBackdrop } from "@/components/GlobalAnimatedBackdrop";
import { NavigationProgress } from "@/components/MotionPrimitives";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  user: {
    id: string;
    email: string;
    role: string;
    roleDisplayName: string;
    profile: { fullName: string } | null;
  };
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/website", label: "Website Management", icon: Globe },
  { href: "/admin/pages", label: "Page Management", icon: FileEdit },
  { href: "/admin/events", label: "Events Management", icon: Calendar },
  { href: "/admin/registrations", label: "Event Registrations", icon: ClipboardList },
  { href: "/admin/members", label: "Members Management", icon: Users },
  { href: "/admin/team", label: "Team Management", icon: UserCheck },
  { href: "/admin/projects", label: "Projects Management", icon: Code2 },
  { href: "/admin/resources", label: "Learning Hub", icon: BookOpen },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/messages", label: "Contact Messages", icon: Mail },
  { href: "/admin/administrators", label: "Administrators", icon: ShieldCheck, superOnly: true },
  { href: "/admin/roles", label: "Roles & Permissions", icon: KeyRound, superOnly: true },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: Activity },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ user, children }: AdminShellProps) {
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
      <div className="space-y-4">
        <Link href="/admin" className="flex items-center gap-3 px-2">
          <BrandLogo size={36} className="border-[#FF6B2C]/60" />
          <div>
            <p className="font-heading text-sm font-bold text-[var(--text-primary)]">
              IGNITE Admin
            </p>
            <p className="font-mono text-[10px] font-semibold text-[#FF6B2C]">{user.role}</p>
          </div>
        </Link>

        <nav className="space-y-0.5">
          {ADMIN_NAV.filter((n) => !n.superOnly || user.role === "SUPER_ADMIN").map((item) => {
            const active =
              item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition",
                  active
                    ? "border border-[#FF6B2C]/35 bg-[#FF6B2C]/15 text-[#FF6B2C]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#FFB347] transition hover:bg-[var(--bg-elevated)]"
        >
          <Shield className="h-4 w-4" /> Member Portal
        </Link>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-[var(--text-secondary)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          <Home className="h-4 w-4" /> Public Site
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-[#EF4444] transition hover:bg-[#EF4444]/10"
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
      <aside className="relative z-10 hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-xl lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/90 px-4 backdrop-blur-xl lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 text-[var(--text-primary)] lg:hidden"
              aria-label="Open admin navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              IGNITE COMMAND CENTER &bull;{" "}
              <span className="font-semibold text-[#FFB347]">{user.roleDisplayName}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] sm:block">
              {user.profile?.fullName || user.email}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7">{children}</main>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex bg-black/75 backdrop-blur-xs lg:hidden"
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
