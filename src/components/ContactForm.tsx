"use client";

import React, { useState } from "react";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/Providers";
import { SpotlightCard } from "@/components/MotionPrimitives";

export function ContactForm() {
  const { toast } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [autoReplySent, setAutoReplySent] = useState(false);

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
      setAutoReplySent(Boolean(data.autoReplySent));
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
      <SpotlightCard className="rounded-2xl border-[#22C55E]/40 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#22C55E]" />
        <h3 className="mt-3 font-heading text-xl font-bold text-[var(--text-primary)]">
          Message Received
        </h3>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {autoReplySent
            ? "Thank you for filling out the form! We have sent a confirmation email to your inbox and forwarded your inquiry to IGNITE Club."
            : "Your message has been saved and will be reviewed by the IGNITE team."}
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="btn-ignite-secondary mt-6 px-5 py-2.5 text-xs"
        >
          Send Another Message
        </button>
      </SpotlightCard>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="ignite-card space-y-4 rounded-2xl p-6 sm:p-7">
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
          <label className="text-xs font-medium text-[var(--text-secondary)]">Full Name *</label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Email Address *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="text-xs font-medium text-[var(--text-secondary)]">Subject *</label>
        <input
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Event inquiry, sponsorship, collaboration, or support"
          className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-[var(--text-secondary)]">Message *</label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message..."
          className="ignite-input mt-1.5 px-3.5 py-2.5 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="btn-ignite-primary w-full px-6 py-3 text-sm disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Send Message
      </button>
    </form>
  );
}
