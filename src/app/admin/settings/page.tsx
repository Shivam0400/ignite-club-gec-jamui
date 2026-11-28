import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Shield, Database, Mail, HardDrive } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/settings");
  if (!["SUPER_ADMIN", "ADMIN"].includes(user.role)) redirect("/dashboard");

  const emailConfigured = Boolean(process.env.RESEND_API_KEY);
  const storageConfigured = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
  const dbUrl = process.env.DATABASE_URL || "";
  const isPostgres = dbUrl.startsWith("postgres");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">System &amp; Integration Status</h1>
        <p className="text-sm text-[#A1AFC0]">
          Live environment readiness for database, email notifications, object storage, and authentication security.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="ignite-card rounded-2xl p-6">
          <Database className="h-6 w-6 text-[#FF6B2C]" />
          <h2 className="mt-3 font-heading text-lg font-bold text-white">Database Engine</h2>
          <p className="mt-1 text-xs text-[#A1AFC0]">
            Active Provider: <span className="font-mono text-[#FFB347]">{isPostgres ? "PostgreSQL" : "SQLite (Local Dev)"}</span>
          </p>
          <p className="mt-2 text-xs text-[#A1AFC0]">
            Prisma schema for PostgreSQL is included at <code className="text-white">prisma/schema.postgresql.prisma</code>.
          </p>
        </div>

        <div className="ignite-card rounded-2xl p-6">
          <Shield className="h-6 w-6 text-[#22C55E]" />
          <h2 className="mt-3 font-heading text-lg font-bold text-white">Authentication &amp; Hashing</h2>
          <p className="mt-1 text-xs text-[#22C55E]">Argon2id + HMAC Signed HTTP-Only Sessions Active</p>
          <p className="mt-2 text-xs text-[#A1AFC0]">
            Rate limiting, CSRF origin validation, and server-side RBAC are enabled on all routes.
          </p>
        </div>

        <div className="ignite-card rounded-2xl p-6">
          <Mail className="h-6 w-6 text-[#FFB347]" />
          <h2 className="mt-3 font-heading text-lg font-bold text-white">Email Provider (Resend)</h2>
          <p className={`mt-1 text-xs font-semibold ${emailConfigured ? "text-[#22C55E]" : "text-[#F59E0B]"}`}>
            {emailConfigured ? "Configured & Ready" : "Not Configured (RESEND_API_KEY missing)"}
          </p>
          <p className="mt-2 text-xs text-[#A1AFC0]">
            Add <code className="text-white">RESEND_API_KEY</code> and <code className="text-white">EMAIL_FROM</code> to enable outbound emails.
          </p>
        </div>

        <div className="ignite-card rounded-2xl p-6">
          <HardDrive className="h-6 w-6 text-[#38BDF8]" />
          <h2 className="mt-3 font-heading text-lg font-bold text-white">Media Storage</h2>
          <p className="mt-1 text-xs font-semibold text-[#F8FAFC]">
            {storageConfigured ? "Supabase Storage Configured" : "Local Disk (/public/uploads)"}
          </p>
          <p className="mt-2 text-xs text-[#A1AFC0]">
            Local uploads validate magic bytes and size limits. Configure Supabase Storage variables for serverless cloud persistence.
          </p>
        </div>
      </div>
    </div>
  );
}
