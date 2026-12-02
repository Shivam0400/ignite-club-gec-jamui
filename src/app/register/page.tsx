"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/components/Providers";

function RegisterFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const inviteToken = params.get("invite");
  const { toast } = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [personalEmail, setPersonalEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [department, setDepartment] = useState("Computer Science & Engineering");
  const [academicYear, setAcademicYear] = useState("2nd Year");
  const [rollNumber, setRollNumber] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (inviteToken) {
        const res = await fetch("/api/auth/accept-invite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: inviteToken,
            fullName,
            password,
            department,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to accept invitation.");
          return;
        }
        toast({
          type: "success",
          title: "Administrator Account Activated",
          description: data.message,
        });
        router.push("/login");
        return;
      }

      const skills = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          personalEmail,
          password,
          confirmPassword,
          department,
          academicYear,
          rollNumber,
          skills,
          githubUrl,
          linkedinUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }

      toast({ type: "success", title: "Registration Successful", description: data.message });
      router.push("/login");
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-10">
      <div className="tech-grid-bg pointer-events-none fixed inset-0 opacity-35" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 h-80 w-[480px] -translate-x-1/2 rounded-full bg-[#FF6B2C]/14 blur-[120px]"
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

      <div className="relative w-full max-w-2xl pt-8">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex flex-col items-center gap-2.5">
            <div className="orange-glow-ring rounded-full p-0.5">
              <BrandLogo size={60} priority className="border-2 border-[#FF6B2C]/70" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {inviteToken
                  ? "Accept Administrator Invitation"
                  : "Join IGNITE Technical & Innovation Club"}
              </h1>
              <p className="font-mono text-xs text-[#FFB347]">
                Government Engineering College, Jamui
              </p>
            </div>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="ignite-card space-y-4 rounded-2xl p-6 sm:p-7">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#EF4444]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Full Name *
              </label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
              />
            </div>

            {!inviteToken && (
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  College Email *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@gecjamui.ac.in"
                  className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}
          </div>

          {!inviteToken && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Personal Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={personalEmail}
                    onChange={(e) => setPersonalEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Roll Number *
                  </label>
                  <input
                    required
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="e.g. 23CSE045"
                    className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Department *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
                  >
                    <option>Computer Science &amp; Engineering</option>
                    <option>Electronics &amp; Communication Engineering</option>
                    <option>Electrical Engineering</option>
                    <option>Mechanical Engineering</option>
                    <option>Civil Engineering</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Year of Study *
                  </label>
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
                  >
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Password *
              </label>
              <div className="relative mt-1.5">
                <input
                  required
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, upper, lower, digit, symbol"
                  className="ignite-input py-2.5 pr-10 pl-3.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[#FF6B2C]"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {!inviteToken && (
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Confirm Password *
                </label>
                <input
                  required
                  type={showPwd ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}
          </div>

          {!inviteToken && (
            <>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Technical Skills (comma-separated)
                </label>
                <input
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="C++, Python, React, TypeScript, Figma"
                  className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    GitHub Profile (Optional)
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    LinkedIn Profile (Optional)
                  </label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-ignite-primary w-full py-3 text-sm disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {inviteToken ? "Activate Admin Account" : "Create Member Account"}
          </button>

          <p className="text-center text-xs text-[var(--text-secondary)]">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-[#FFB347] hover:text-[#FF6B2C]">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-primary)]" />}>
      <RegisterFormInner />
    </Suspense>
  );
}
