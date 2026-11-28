import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_ABOUT_CMS, DEFAULT_HOME_CMS } from "@/lib/cms-defaults";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const [settings, homePage, aboutPage] = await Promise.all([
    prisma.websiteSetting.findUnique({ where: { key: "global" } }),
    prisma.pageContent.findUnique({ where: { slug: "home" } }),
    prisma.pageContent.findUnique({ where: { slug: "about" } }),
  ]);

  return NextResponse.json({
    settings: settings
      ? {
          ...settings,
          socialLinks: safeJsonParse(settings.socialLinks, {}),
        }
      : null,
    home: homePage ? safeJsonParse(homePage.publishedContent, DEFAULT_HOME_CMS) : DEFAULT_HOME_CMS,
    about: aboutPage ? safeJsonParse(aboutPage.publishedContent, DEFAULT_ABOUT_CMS) : DEFAULT_ABOUT_CMS,
  });
}
