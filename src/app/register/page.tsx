"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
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
        toast({ type: "success", title: "Administrator Account Activated", description: data.message });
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
    <div className="flex min-h-screen items-center justify-center bg-[#080B12] px-4 py-12">
      <div className="tech-grid-bg pointer-events-none fixed inset-0 opacity-30" />
      <div className="relative w-full max-w-2xl">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex flex-col items-center gap-3">
            <BrandLogo size={64} priority className="orange-glow-ring" />
            <div>
              <h1 className="font-heading text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                {inviteToken ? "Accept Administrator Invitation" : "Join IGNITE Technical & Innovation Club"}
              </h1>
              <p className="font-mono text-xs text-[#FFB347]">
                Government Engineering College, Jamui
              </p>
            </div>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="ignite-card space-y-5 rounded-2xl p-6 sm:p-8">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#EF4444]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-[#A1AFC0]">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
              />
            </div>

            {!inviteToken && (
              <div>
                <label className="text-xs font-medium text-[#A1AFC0]">College Email *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@gecjamui.ac.in"
                  className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
                />
              </div>
            )}
          </div>

          {!inviteToken && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-[#A1AFC0]">Personal Email (Optional)</label>
                  <input
                    type="email"
                    value={personalEmail}
                    onChange={(e) => setPersonalEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#A1AFC0]">Roll Number *</label>
                  <input
                    required
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="e.g. 23CSE045"
                    className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-[#A1AFC0]">Department *</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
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
                  <label className="text-xs font-medium text-[#A1AFC0]">Year of Study *</label>
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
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
              <label className="text-xs font-medium text-[#A1AFC0]">Password *</label>
              <div className="relative mt-1.5">
                <input
                  required
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, upper, lower, digit, symbol"
                  className="w-full rounded-xl border border-[#263548] bg-[#080B12] py-2.5 pr-10 pl-3.5 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#A1AFC0]"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {!inviteToken && (
              <div>
                <label className="text-xs font-medium text-[#A1AFC0]">Confirm Password *</label>
                <input
                  required
                  type={showPwd ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            )}
          </div>

          {!inviteToken && (
            <>
              <div>
                <label className="text-xs font-medium text-[#A1AFC0]">
                  Technical Skills (comma-separated)
                </label>
                <input
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="C++, Python, React, TypeScript, Figma"
                  className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-[#A1AFC0]">GitHub Profile (Optional)</label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#A1AFC0]">LinkedIn Profile (Optional)</label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] py-3 text-sm font-semibold text-white transition hover:bg-[#ff7d45] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {inviteToken ? "Activate Admin Account" : "Create Member Account"}
          </button>

          <p className="text-center text-xs text-[#A1AFC0]">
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
    <Suspense fallback={<div className="min-h-screen bg-[#080B12]" />}>
      <RegisterFormInner />
    </Suspense>
  );
}
