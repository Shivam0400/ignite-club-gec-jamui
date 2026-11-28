"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, Mail, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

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
    <div className="flex min-h-screen items-center justify-center bg-[#080B12] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex flex-col items-center gap-3">
            <BrandLogo size={60} priority />
            <h1 className="font-heading text-2xl font-bold text-[#F8FAFC]">Reset Password</h1>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="ignite-card space-y-4 rounded-2xl p-7">
          {error && (
            <p className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#EF4444]">
              {error}
            </p>
          )}
          {response ? (
            <div className="space-y-3 text-sm text-[#A1AFC0]">
              <p className="text-[#22C55E]">{response.message}</p>
              {response.note && (
                <p className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 text-xs text-[#F59E0B]">
                  {response.note}
                </p>
              )}
            </div>
          ) : (
            <>
              <p className="text-xs text-[#A1AFC0]">
                Enter your registered account email to request a secure password reset link.
              </p>
              <div>
                <label className="text-xs text-[#A1AFC0]">Email Address</label>
                <div className="relative mt-1.5">
                  <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A1AFC0]" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#263548] bg-[#080B12] py-2.5 pr-4 pl-10 text-sm text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] py-3 text-sm font-semibold text-white"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Send Reset Instructions
              </button>
            </>
          )}

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-[#A1AFC0] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </form>
      </div>
    </div>
  );
}
