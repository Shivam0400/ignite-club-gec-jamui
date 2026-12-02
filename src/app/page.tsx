import { PublicShell } from "@/components/PublicShell";
import { HomeClient } from "@/components/HomeClient";
import { DEFAULT_HOME_CMS, type HomeCmsContent } from "@/lib/cms-defaults";
import { getCachedHomeData, getCachedSiteSettings } from "@/lib/public-cache";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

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
        teamPreview={data.teamPreview}
      />
    </PublicShell>
  );
}
