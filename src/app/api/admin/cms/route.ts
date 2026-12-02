import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  getRequestClientInfo,
  requirePermission,
  verifyCsrfOrigin,
} from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { invalidatePublicCache } from "@/lib/public-cache";
import { safeJsonParse } from "@/lib/utils";
import { DEFAULT_ABOUT_CMS, DEFAULT_HOME_CMS } from "@/lib/cms-defaults";

export async function GET() {
  try {
    await requirePermission("cms.view");
    const [settings, home, about] = await Promise.all([
      prisma.websiteSetting.findUnique({ where: { key: "global" } }),
      prisma.pageContent.findUnique({ where: { slug: "home" } }),
      prisma.pageContent.findUnique({ where: { slug: "about" } }),
    ]);

    return NextResponse.json({
      settings: settings
        ? { ...settings, socialLinks: safeJsonParse(settings.socialLinks, {}) }
        : null,
      pages: {
        home: home
          ? {
              ...home,
              draftContent: safeJsonParse(home.draftContent, DEFAULT_HOME_CMS),
              publishedContent: safeJsonParse(home.publishedContent, DEFAULT_HOME_CMS),
            }
          : null,
        about: about
          ? {
              ...about,
              draftContent: safeJsonParse(about.draftContent, DEFAULT_ABOUT_CMS),
              publishedContent: safeJsonParse(about.publishedContent, DEFAULT_ABOUT_CMS),
            }
          : null,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load CMS" }, { status: 500 });
  }
}

const cmsUpdateSchema = z.object({
  type: z.enum(["PAGE", "SETTINGS"]),
  slug: z.enum(["home", "about"]).optional(),
  mode: z.enum(["DRAFT", "PUBLISH", "UNPUBLISH"]).optional(),
  content: z.record(z.unknown()).optional(),
  settings: z
    .object({
      siteTitle: z.string().min(3).max(200).optional(),
      clubName: z.string().min(2).max(150).optional(),
      tagline: z.string().min(2).max(200).optional(),
      collegeName: z.string().min(2).max(200).optional(),
      collegeLocation: z.string().max(200).optional(),
      logoUrl: z.string().max(500).optional(),
      faviconUrl: z.string().max(500).optional(),
      seoDescription: z.string().max(400).optional(),
      contactEmail: z.string().email().optional(),
      contactPhone: z.string().max(60).optional(),
      collegeAddress: z.string().max(300).optional(),
      socialLinks: z.record(z.string()).optional(),
      requireMemberApproval: z.boolean().optional(),
      maintenanceMode: z.boolean().optional(),
    })
    .optional(),
});

export async function PATCH(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }
    const admin = await requirePermission("cms.edit");
    const body = await req.json().catch(() => null);
    const parsed = cmsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid CMS payload" },
        { status: 400 }
      );
    }

    const { ipAddress } = await getRequestClientInfo();
    const d = parsed.data;

    if (d.type === "SETTINGS" && d.settings) {
      // Critical security/system toggles require SUPER_ADMIN or settings.manage
      if (
        (d.settings.maintenanceMode !== undefined || d.settings.requireMemberApproval !== undefined) &&
        admin.role !== "SUPER_ADMIN" &&
        !admin.permissions.includes("settings.manage")
      ) {
        return NextResponse.json(
          { error: "Only Super Admin can change critical system settings." },
          { status: 403 }
        );
      }

      const s = d.settings;
      const updated = await prisma.websiteSetting.update({
        where: { key: "global" },
        data: {
          ...(s.siteTitle !== undefined ? { siteTitle: s.siteTitle } : {}),
          ...(s.clubName !== undefined ? { clubName: s.clubName } : {}),
          ...(s.tagline !== undefined ? { tagline: s.tagline } : {}),
          ...(s.collegeName !== undefined ? { collegeName: s.collegeName } : {}),
          ...(s.collegeLocation !== undefined ? { collegeLocation: s.collegeLocation } : {}),
          ...(s.logoUrl !== undefined ? { logoUrl: s.logoUrl } : {}),
          ...(s.faviconUrl !== undefined ? { faviconUrl: s.faviconUrl } : {}),
          ...(s.seoDescription !== undefined ? { seoDescription: s.seoDescription } : {}),
          ...(s.contactEmail !== undefined ? { contactEmail: s.contactEmail } : {}),
          ...(s.contactPhone !== undefined ? { contactPhone: s.contactPhone } : {}),
          ...(s.collegeAddress !== undefined ? { collegeAddress: s.collegeAddress } : {}),
          ...(s.socialLinks !== undefined ? { socialLinks: JSON.stringify(s.socialLinks) } : {}),
          ...(s.requireMemberApproval !== undefined
            ? { requireMemberApproval: s.requireMemberApproval }
            : {}),
          ...(s.maintenanceMode !== undefined ? { maintenanceMode: s.maintenanceMode } : {}),
        },
      });

      await recordAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        action: "WEBSITE_SETTINGS_UPDATED",
        entityType: "WebsiteSetting",
        entityId: updated.id,
        ipAddress,
      });

      invalidatePublicCache();

      return NextResponse.json({
        settings: { ...updated, socialLinks: safeJsonParse(updated.socialLinks, {}) },
      });
    }

    if (d.type === "PAGE" && d.slug) {
      const mode = d.mode || "DRAFT";
      if ((mode === "PUBLISH" || mode === "UNPUBLISH") && admin.role !== "SUPER_ADMIN" && !admin.permissions.includes("cms.publish")) {
        return NextResponse.json({ error: "Missing cms.publish permission" }, { status: 403 });
      }

      const existing = await prisma.pageContent.findUnique({ where: { slug: d.slug } });
      if (!existing) {
        return NextResponse.json({ error: "Page not found" }, { status: 404 });
      }

      const nextDraft = d.content ? JSON.stringify(d.content) : existing.draftContent;

      const updated = await prisma.pageContent.update({
        where: { slug: d.slug },
        data: {
          draftContent: nextDraft,
          ...(mode === "PUBLISH"
            ? {
                publishedContent: nextDraft,
                status: "PUBLISHED",
                publishedAt: new Date(),
              }
            : mode === "UNPUBLISH"
            ? { status: "DRAFT" }
            : {}),
          updatedById: admin.id,
        },
      });

      await recordAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        action: `CMS_PAGE_${mode}`,
        entityType: "PageContent",
        entityId: updated.id,
        metadata: { slug: d.slug, status: updated.status },
        ipAddress,
      });

      invalidatePublicCache();

      return NextResponse.json({ page: updated });
    }

    return NextResponse.json({ error: "Invalid CMS operation" }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update CMS" }, { status: 500 });
  }
}
