"use client";

import React, { useEffect, useState } from "react";
import { Archive, Check, Search, Trash2 } from "lucide-react";
import { useToast } from "@/components/Providers";
import { formatDate } from "@/lib/utils";

interface MessageRow {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [q, setQ] = useState("");

  const load = () => {
    fetch(`/api/admin/messages?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => setMessages(d.messages || []));
  };

  useEffect(() => {
    load();
  }, [q]);

  const setStatus = async (id: string, status: "READ" | "ARCHIVED") => {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      toast({ type: "success", title: `Message marked ${status}` });
      load();
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/admin/messages?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ type: "success", title: "Message Deleted" });
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Contact Messages</h1>
          <p className="text-sm text-[#A1AFC0]">Review, archive, and manage public inquiries.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A1AFC0]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search messages..."
            className="w-full rounded-xl border border-[#263548] bg-[#121C2A] py-2 pr-3 pl-9 text-xs text-white"
          />
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="ignite-card rounded-2xl p-10 text-center text-sm text-[#A1AFC0]">
          No contact messages found.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m.id} className="ignite-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#FF6B2C]/15 px-2 py-0.5 font-mono text-[10px] text-[#FFB347]">
                      {m.status}
                    </span>
                    <span className="font-mono text-[10px] text-[#A1AFC0]">
                      {formatDate(m.createdAt, true)}
                    </span>
                  </div>
                  <h2 className="mt-2 font-heading text-base font-bold text-white">{m.subject}</h2>
                  <p className="text-xs text-[#FFB347]">
                    {m.fullName} &bull; {m.email}
                  </p>
                  <p className="mt-2 text-sm text-[#A1AFC0]">{m.message}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus(m.id, "READ")}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#22C55E]/15 px-3 py-1.5 text-xs text-[#22C55E]"
                  >
                    <Check className="h-3.5 w-3.5" /> Read
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(m.id, "ARCHIVED")}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#192536] px-3 py-1.5 text-xs text-white"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(m.id)}
                    className="rounded-lg border border-[#EF4444]/40 p-1.5 text-[#EF4444]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
