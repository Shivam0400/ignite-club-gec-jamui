"use client";

import React, { useState } from "react";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/Providers";

export function ContactForm() {
  const { toast } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, subject, message, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Failed to Send", description: data.error });
        return;
      }
      setSent(true);
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
      toast({ type: "success", title: "Message Sent", description: data.message });
    } catch {
      toast({ type: "error", title: "Network Error", description: "Unable to send message." });
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="ignite-card rounded-2xl border-[#22C55E]/40 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#22C55E]" />
        <h3 className="mt-3 font-heading text-xl font-bold text-[#F8FAFC]">Message Received</h3>
        <p className="mt-2 text-sm text-[#A1AFC0]">
          Your message has been saved and will be reviewed by the IGNITE team.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-6 rounded-xl bg-[#192536] px-5 py-2.5 text-xs font-semibold text-white"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="ignite-card space-y-4 rounded-2xl p-6 sm:p-8">
      {/* Honeypot anti-spam trap */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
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
        <div>
          <label className="text-xs font-medium text-[#A1AFC0]">Email Address *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="text-xs font-medium text-[#A1AFC0]">Subject *</label>
        <input
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Event inquiry, sponsorship, collaboration, or support"
          className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-[#A1AFC0]">Message *</label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message..."
          className="mt-1.5 w-full rounded-xl border border-[#263548] bg-[#080B12] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#ff7d45] disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Send Message
      </button>
    </form>
  );
}
