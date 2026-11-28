"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { useToast } from "@/components/Providers";

export function LearningProgressButton({
  resourceId,
  initialStatus,
  isAuthenticated,
}: {
  resourceId: string;
  initialStatus: string | null;
  isAuthenticated: boolean;
}) {
  const [status, setStatus] = useState<string | null>(initialStatus);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  if (!isAuthenticated) return null;

  const toggle = async () => {
    const next = status === "COMPLETED" ? "IN_PROGRESS" : "COMPLETED";
    setLoading(true);
    try {
      const res = await fetch(`/api/learning/${resourceId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        toast({ type: "error", title: "Could not save progress" });
        return;
      }
      setStatus(next);
      toast({
        type: "success",
        title: next === "COMPLETED" ? "Marked as Completed" : "Marked In Progress",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
        status === "COMPLETED"
          ? "border border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]"
          : "bg-[#FF6B2C] text-white hover:bg-[#ff7d45]"
      }`}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : status === "COMPLETED" ? (
        <CheckCircle2 className="h-4 w-4" />
      ) : (
        <Circle className="h-4 w-4" />
      )}
      {status === "COMPLETED" ? "Completed" : "Mark as Completed"}
    </button>
  );
}
