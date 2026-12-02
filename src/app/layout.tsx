import type { Metadata } from "next";
import { Orbitron, Chakra_Petch, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { prisma } from "@/lib/prisma";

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

export async function generateMetadata(): Promise<Metadata> {
  const settings = await prisma.websiteSetting.findUnique({ where: { key: "global" } }).catch(() => null);
  const title = settings?.siteTitle || "IGNITE Technical & Innovation Club | Government Engineering College, Jamui";
  const description =
    settings?.seoDescription ||
    "Official digital ecosystem of IGNITE Technical & Innovation Club at Government Engineering College, Jamui. Ignite ideas. Build the future.";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(appUrl),
    title: {
      default: title,
      template: "%s | IGNITE — GEC Jamui",
    },
    description,
    keywords: [
      "IGNITE Technical & Innovation Club",
      "Government Engineering College Jamui",
      "GEC Jamui",
      "Coding Club",
      "Hackathons",
      "Student Developer Community",
      "Bihar Engineering",
    ],
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "IGNITE Technical & Innovation Club",
      images: [{ url: "/images/ignite-logo.jpg", width: 1024, height: 1024, alt: "IGNITE Logo" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/ignite-logo.jpg"],
    },
    icons: {
      icon: "/icon.png",
      apple: "/apple-touch-icon.png",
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
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${orbitron.variable} ${chakraPetch.variable} ${jetbrainsMono.variable} dark`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] antialiased transition-colors duration-300 selection:bg-[#FF6B2C]/30 selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
