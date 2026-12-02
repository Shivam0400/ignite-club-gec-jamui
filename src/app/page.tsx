import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { HomeClient } from "@/components/HomeClient";
import { DEFAULT_HOME_CMS, type HomeCmsContent } from "@/lib/cms-defaults";
import { getCachedHomeData, getCachedSiteSettings } from "@/lib/public-cache";
import { canonicalUrl } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: {
    canonical: canonicalUrl("/"),
  },
};

export default async function HomePage() {
  const [settings, data] = await Promise.all([getCachedSiteSettings(), getCachedHomeData()]);

  const cms = data.homePage
    ? safeJsonParse<HomeCmsContent>(data.homePage.publishedContent, DEFAULT_HOME_CMS)
    : DEFAULT_HOME_CMS;

  return (
    <PublicShell>
      <HomeClient
        cms={cms}
        logoUrl={settings.logoUrl}
        liveCounts={data.liveCounts}
        featuredEvents={data.featuredEvents}
        featuredProjects={data.featuredProjects}
        learningResources={data.learningResources}
        facultyCoordinators={data.facultyCoordinators}
        teamPreview={data.teamPreview}
      />
    </PublicShell>
  );
}
