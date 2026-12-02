"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, Mail, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { GlobalAnimatedBackdrop } from "@/components/GlobalAnimatedBackdrop";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<{ message: string; note?: string } | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send reset link.");
        return;
      }
      setResponse(data);
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-10">
      <GlobalAnimatedBackdrop />
      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex flex-col items-center gap-3">
            <div className="orange-glow-ring rounded-full p-0.5">
              <BrandLogo size={60} priority className="border-2 border-[#FF6B2C]/70" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-[var(--text-primary)]">
              Reset Password
            </h1>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="ignite-card space-y-4 rounded-2xl p-6 sm:p-7">
          {error && (
            <p className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#EF4444]">
              {error}
            </p>
          )}
          {response ? (
            <div className="space-y-3 text-sm text-[var(--text-secondary)]">
              <p className="text-[#22C55E]">{response.message}</p>
              {response.note && (
                <p className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 text-xs text-[#F59E0B]">
                  {response.note}
                </p>
              )}
            </div>
          ) : (
            <>
              <p className="text-xs text-[var(--text-secondary)]">
                Enter your registered account email to request a secure password reset link.
              </p>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="ignite-input py-2.5 pr-4 pl-10 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-ignite-primary w-full py-3 text-sm disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Send Reset Instructions
              </button>
            </>
          )}

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[#FF6B2C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </form>
      </div>
    </div>
  );
}
