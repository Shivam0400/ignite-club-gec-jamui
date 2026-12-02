import type { Metadata } from "next";
import { createElement } from "react";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL || "https://ignite-club-gec-jamui.vercel.app";
  return raw.replace(/\/+$/, "");
}

export function canonicalUrl(pathname: string): string {
  const base = getSiteUrl();
  if (!pathname || pathname === "/") return `${base}/`;
  return `${base}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image = "/images/ignite-logo.jpg",
  keywords = [],
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const url = canonicalUrl(path);
  return {
    title,
    description,
    keywords: [
      "IGNITE Club GEC Jamui",
      "IGNITE Technical & Innovation Club",
      "Government Engineering College Jamui",
      "GEC Jamui",
      ...keywords,
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} | IGNITE Club GEC Jamui`,
      description,
      url,
      type: "website",
      siteName: "IGNITE Technical & Innovation Club — GEC Jamui",
      locale: "en_IN",
      images: [{ url: image, alt: `${title} — IGNITE Club GEC Jamui` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | IGNITE Club GEC Jamui`,
      description,
      images: [image],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

export function buildOrganizationJsonLd(settings: {
  clubName: string;
  tagline: string;
  collegeName: string;
  collegeLocation: string;
  collegeAddress: string;
  contactEmail: string;
  logoUrl: string;
  seoDescription: string;
  socialLinks: Record<string, string>;
}) {
  const siteUrl = getSiteUrl();
  const logoAbs = settings.logoUrl?.startsWith("http")
    ? settings.logoUrl
    : `${siteUrl}${settings.logoUrl || "/images/ignite-logo.jpg"}`;
  const sameAs = Object.values(settings.socialLinks || {}).filter(
    (u) => typeof u === "string" && u.startsWith("http")
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: settings.clubName,
        alternateName: [
          "IGNITE Club GEC Jamui",
          "IGNITE GEC Jamui",
          "IGNITE Technical Club GEC Jamui",
          "IGNITE Innovation Club Jamui",
        ],
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: logoAbs,
        },
        image: logoAbs,
        slogan: settings.tagline,
        description: settings.seoDescription,
        email: settings.contactEmail,
        address: {
          "@type": "PostalAddress",
          streetAddress: settings.collegeAddress,
          addressLocality: "Jamui",
          addressRegion: "Bihar",
          addressCountry: "IN",
        },
        parentOrganization: {
          "@type": "CollegeOrUniversity",
          name: settings.collegeName,
          url: "https://www.gecjamui.org",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Jamui",
            addressRegion: "Bihar",
            addressCountry: "IN",
          },
        },
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "IGNITE Club GEC Jamui — IGNITE Technical & Innovation Club",
        alternateName: ["IGNITE GEC Jamui", "IGNITE Club"],
        description: settings.seoDescription,
        publisher: { "@id": `${siteUrl}/#organization` },
        inLanguage: "en-IN",
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return createElement("script", {
    type: "application/ld+json",
    dangerouslySetInnerHTML: { __html: JSON.stringify(data) },
  });
}
