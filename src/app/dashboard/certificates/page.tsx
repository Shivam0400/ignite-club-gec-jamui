import { redirect } from "next/navigation";
import { Award, Download } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MemberCertificatesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/certificates");
  const certificates = await prisma.certificate.findMany({
    where: { userId: user.id },
    include: { event: { select: { title: true } } },
    orderBy: { issuedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Certificates</h1>
        <p className="text-sm text-[#A1AFC0]">
          Official certificates issued by IGNITE Technical &amp; Innovation Club, GEC Jamui.
        </p>
      </div>

      {certificates.length === 0 ? (
        <div className="ignite-card rounded-2xl p-12 text-center">
          <Award className="mx-auto h-10 w-10 text-[#FFB347]" />
          <h2 className="mt-3 font-heading text-lg font-semibold text-white">
            No Certificates Issued Yet
          </h2>
          <p className="mt-1 text-sm text-[#A1AFC0]">
            Certificates earned from hackathons, workshops, and club achievements will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {certificates.map((cert) => (
            <div key={cert.id} className="ignite-card rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <span className="rounded bg-[#FF6B2C]/15 px-2.5 py-1 font-mono text-xs text-[#FFB347]">
                  {cert.certificateNo}
                </span>
                <span className="font-mono text-xs text-[#A1AFC0]">
                  {formatDate(cert.issuedAt)}
                </span>
              </div>
              <h2 className="mt-4 font-heading text-xl font-bold text-white">{cert.title}</h2>
              {cert.event && (
                <p className="mt-1 text-xs text-[#FF6B2C]">Event: {cert.event.title}</p>
              )}
              {cert.description && (
                <p className="mt-2 text-sm text-[#A1AFC0]">{cert.description}</p>
              )}
              {cert.fileUrl && (
                <a
                  href={cert.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Download className="h-3.5 w-3.5" /> Download Certificate
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
