"use client";

import React, { useEffect, useState } from "react";
import { Activity, Search } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface AuditRow {
  id: string;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: string;
  ipAddress: string | null;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [actionFilter, setActionFilter] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/admin/audit-logs?action=${encodeURIComponent(actionFilter)}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          setError(d.error || "Forbidden");
          return;
        }
        setLogs(d.logs || []);
      });
  }, [actionFilter]);

  if (error) {
    return (
      <div className="ignite-card rounded-2xl border-[#EF4444]/40 p-8 text-center text-sm text-[#EF4444]">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-white">
            <Activity className="h-6 w-6 text-[#FF6B2C]" /> Security &amp; Audit Logs
          </h1>
          <p className="text-sm text-[#A1AFC0]">
            Immutable record of authentication, CMS updates, role changes, and moderation actions.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A1AFC0]" />
          <input
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            placeholder="Filter action (e.g. LOGIN)"
            className="w-full rounded-xl border border-[#263548] bg-[#121C2A] py-2 pr-3 pl-9 text-xs text-white"
          />
        </div>
      </div>

      <div className="ignite-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#263548] bg-[#0D1420] font-mono text-[#A1AFC0]">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263548]">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#192536]/30">
                  <td className="px-4 py-3 font-mono text-[11px] text-[#A1AFC0]">
                    {formatDate(log.createdAt, true)}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#FFB347]">{log.action}</td>
                  <td className="px-4 py-3 text-white">{log.actorEmail || "system"}</td>
                  <td className="px-4 py-3 text-[#A1AFC0]">{log.entityType}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#A1AFC0]">
                    {log.ipAddress || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
