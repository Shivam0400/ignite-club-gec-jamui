"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, Save } from "lucide-react";
import { useToast } from "@/components/Providers";

interface RoleRow {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  rolePermissions: Array<{ permissionId: string }>;
  _count: { users: number };
}

interface PermRow {
  id: string;
  key: string;
  module: string;
  description: string | null;
}

export default function AdminRolesPage() {
  const { toast } = useToast();
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [permissions, setPermissions] = useState<PermRow[]>([]);
  const [error, setError] = useState("");

  const load = () => {
    fetch("/api/admin/roles")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          setError(d.error || "Forbidden");
          return;
        }
        setRoles(d.roles || []);
        setPermissions(d.permissions || []);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const togglePerm = async (role: RoleRow, permId: string) => {
    if (role.name === "SUPER_ADMIN") return;
    const currentIds = role.rolePermissions.map((rp) => rp.permissionId);
    const nextIds = currentIds.includes(permId)
      ? currentIds.filter((id) => id !== permId)
      : [...currentIds, permId];

    const res = await fetch("/api/admin/roles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roleId: role.id, permissionIds: nextIds }),
    });
    if (res.ok) {
      toast({ type: "success", title: `Permissions updated for ${role.name}` });
      load();
    }
  };

  if (error) {
    return (
      <div className="ignite-card rounded-2xl border-[#EF4444]/40 p-8 text-center text-sm text-[#EF4444]">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Roles &amp; Permissions Matrix</h1>
        <p className="text-sm text-[#A1AFC0]">
          Enforced server-side across all API endpoints and portal routes.
        </p>
      </div>

      <div className="space-y-5">
        {roles.map((role) => {
          const assigned = new Set(role.rolePermissions.map((rp) => rp.permissionId));
          return (
            <div key={role.id} className="ignite-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263548] pb-3">
                <div>
                  <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-white">
                    <KeyRound className="h-4 w-4 text-[#FF6B2C]" />
                    {role.displayName} ({role.name})
                  </h2>
                  <p className="text-xs text-[#A1AFC0]">{role.description}</p>
                </div>
                <span className="rounded bg-[#192536] px-2.5 py-1 font-mono text-xs text-[#FFB347]">
                  {role._count.users} users
                </span>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {permissions.map((perm) => {
                  const checked = role.name === "SUPER_ADMIN" || assigned.has(perm.id);
                  return (
                    <label
                      key={perm.id}
                      className={`flex items-center justify-between rounded-xl border p-2.5 text-xs ${
                        checked
                          ? "border-[#FF6B2C]/35 bg-[#FF6B2C]/10 text-white"
                          : "border-[#263548] bg-[#080B12] text-[#A1AFC0]"
                      }`}
                    >
                      <span className="font-mono">{perm.key}</span>
                      <input
                        type="checkbox"
                        disabled={role.name === "SUPER_ADMIN"}
                        checked={checked}
                        onChange={() => togglePerm(role, perm.id)}
                        className="h-4 w-4 accent-[#FF6B2C]"
                      />
                    </label>
                  );
                })}
              </div>
              {role.name === "SUPER_ADMIN" && (
                <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-[#22C55E]">
                  <Save className="h-3.5 w-3.5" /> SUPER_ADMIN retains immutable full system permissions.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
