"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/components/Providers";
import { isAdminPortalRole } from "@/lib/rbac";

function LoginFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verifyMessage, setVerifyMessage] = useState("");

  useEffect(() => {
    const token = params.get("verifyToken");
    if (!token) return;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (ok) {
          setVerifyMessage(d.message || "Email verified! You can sign in.");
        } else {
          setError(d.error || "Verification failed.");
        }
      })
      .catch(() => {});
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }

      toast({
        type: "success",
        title: `Welcome back, ${data.user.fullName}`,
      });

      if (data.user.mustChangePassword) {
        router.push("/dashboard/settings?forcePasswordChange=1");
        router.refresh();
        return;
      }

      const next = params.get("next");
      if (next && next.startsWith("/")) {
        router.push(next);
      } else if (isAdminPortalRole(data.user.role)) {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-10">
      <div className="tech-grid-bg pointer-events-none fixed inset-0 opacity-35" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 h-80 w-96 -translate-x-1/2 rounded-full bg-[#FF6B2C]/14 blur-[120px]"
      />

      <div className="fixed top-4 right-4 left-4 z-20 mx-auto flex max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)] backdrop-blur-md transition hover:border-[#FF6B2C]/50 hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back Home
        </Link>
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-md pt-8">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex flex-col items-center gap-2.5">
            <div className="orange-glow-ring rounded-full p-0.5">
              <BrandLogo size={64} priority className="border-2 border-[#FF6B2C]/70" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold text-[var(--text-primary)]">
                Sign in to IGNITE
              </h1>
              <p className="font-mono text-xs text-[#FFB347]">Ignite ideas. Build the future.</p>
            </div>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="ignite-card space-y-4 rounded-2xl p-6 sm:p-7">
          {verifyMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-3 text-xs text-[#22C55E]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{verifyMessage}</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#EF4444]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gecjamui.ac.in"
                className="ignite-input py-2.5 pr-4 pl-10 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Password</label>
              <Link href="/forgot-password" className="text-xs text-[#FFB347] hover:text-[#FF6B2C]">
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1.5">
              <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="ignite-input py-2.5 pr-11 pl-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[#FF6B2C]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--border-subtle)] bg-[var(--bg-primary)] accent-[#FF6B2C]"
            />
            Keep me signed in for 30 days
          </label>

          <button
            type="submit"
            disabled={loading}
            className="btn-ignite-primary w-full py-3 text-sm disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>

          <p className="text-center text-xs text-[var(--text-secondary)]">
            New to IGNITE?{" "}
            <Link href="/register" className="font-semibold text-[#FFB347] hover:text-[#FF6B2C]">
              Create Member Account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-primary)]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
