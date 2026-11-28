"use client";

import React, { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";

interface AnalyticsResponse {
  stats: Record<string, number>;
  analytics: {
    eventsByCategory: Array<{ name: string; count: number; color: string }>;
    projectsByCategory: Array<{ category: string; count: number }>;
  };
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  if (!data) return <div className="h-64 animate-pulse rounded-2xl bg-[#121C2A]" />;

  const maxEventCount = Math.max(1, ...data.analytics.eventsByCategory.map((e) => e.count));
  const maxProjCount = Math.max(1, ...data.analytics.projectsByCategory.map((p) => p.count));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Platform Analytics</h1>
        <p className="text-sm text-[#A1AFC0]">
          Live metrics computed directly from database records.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="ignite-card rounded-2xl p-6">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-white">
            <BarChart3 className="h-5 w-5 text-[#FF6B2C]" /> Events by Category
          </h2>
          <div className="mt-5 space-y-3">
            {data.analytics.eventsByCategory.map((row) => (
              <div key={row.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#F8FAFC]">{row.name}</span>
                  <span className="font-mono text-[#FFB347]">{row.count}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#080B12]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.round((row.count / maxEventCount) * 100)}%`,
                      backgroundColor: row.color || "#FF6B2C",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ignite-card rounded-2xl p-6">
          <h2 className="font-heading text-lg font-bold text-white">Projects by Domain</h2>
          {data.analytics.projectsByCategory.length === 0 ? (
            <p className="mt-4 text-xs text-[#A1AFC0]">No project submissions recorded yet.</p>
          ) : (
            <div className="mt-5 space-y-3">
              {data.analytics.projectsByCategory.map((row) => (
                <div key={row.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#F8FAFC]">{row.category}</span>
                    <span className="font-mono text-[#FF6B2C]">{row.count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#080B12]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#FFB347]"
                      style={{ width: `${Math.round((row.count / maxProjCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
