import type { Metadata, Viewport } from "next";
import { Orbitron, Chakra_Petch, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { getCachedSiteSettings } from "@/lib/public-cache";
import { buildOrganizationJsonLd, getSiteUrl, JsonLdScript } from "@/lib/seo";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-orbitron",
  display: "swap",
});

const chakraPetch = Chakra_Petch({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-chakra-petch",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#06b6d4",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  const title =
    settings.siteTitle ||
    "IGNITE Club GEC Jamui | IGNITE Technical & Innovation Club — Government Engineering College, Jamui";
  const description =
    settings.seoDescription ||
    "Official website of IGNITE Club GEC Jamui (IGNITE Technical & Innovation Club) at Government Engineering College, Jamui, Bihar — coding events, hackathons, student projects, learning roadmaps, and leadership directory.";
  const appUrl = getSiteUrl();

  return {
    metadataBase: new URL(appUrl),
    title: {
      default: title,
      template: "%s | IGNITE Club GEC Jamui",
    },
    description,
    applicationName: "IGNITE Club GEC Jamui",
    authors: [{ name: "IGNITE Technical & Innovation Club, GEC Jamui", url: appUrl }],
    creator: "IGNITE Technical & Innovation Club — GEC Jamui",
    publisher: "Government Engineering College, Jamui",
    category: "Technology & Student Developer Community",
    keywords: [
      "ignite club gec jamui",
      "IGNITE Club GEC Jamui",
      "IGNITE Technical & Innovation Club",
      "GEC Jamui coding club",
      "GEC Jamui technical club",
      "Government Engineering College Jamui",
      "GEC Jamui",
      "GEC Jamui hackathons",
      "Student Developer Community Bihar",
      "Engineering Club Bihar",
    ],
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title,
      description,
      url: appUrl,
      type: "website",
      locale: "en_IN",
      siteName: "IGNITE Club GEC Jamui",
      images: [
        {
          url: "/images/ignite-logo.jpg",
          width: 1024,
          height: 1024,
          alt: "IGNITE Club GEC Jamui Official Logo",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/ignite-logo.jpg"],
    },
    icons: {
      icon: [
        { url: "/icon.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "IGNITE GEC Jamui",
    },
    verification: {
      ...(process.env.GOOGLE_SITE_VERIFICATION
        ? { google: process.env.GOOGLE_SITE_VERIFICATION }
        : {}),
      other: {
        "msvalidate.01":
          process.env.BING_SITE_VERIFICATION || "FF9182B135DFCFAAF2CFB8A06BE8A355",
      },
    },
  };
}

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var t = localStorage.getItem('ignite-theme');
    var mode = (t === 'light' || t === 'dark') ? t : 'dark';
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(mode);
    window.addEventListener('beforeinstallprompt', function(e) {
      e.preventDefault();
      window.__igniteDeferredPrompt = e;
    });
  } catch(e) {}
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getCachedSiteSettings();
  const orgJsonLd = buildOrganizationJsonLd(settings);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${orbitron.variable} ${chakraPetch.variable} ${jetbrainsMono.variable} dark`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <JsonLdScript data={orgJsonLd} />
      </head>
      <body className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] antialiased transition-colors duration-300 selection:bg-[#06B6D4]/30 selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
