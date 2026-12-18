import type { Metadata } from "next";
import localFont from "next/font/local";
import { AdsterraPopunder } from "@/components/ads/AdsterraPopunder";
import { AdsterraSocialBar } from "@/components/ads/AdsterraSocialBar";
import { JsonLd } from "@/components/JsonLd";
import { getSiteName, getSiteUrl, websiteJsonLd } from "@/lib/seo";
import "./globals.css";

const inter = localFont({
  src: "./fonts/InterVariable.woff2",
  display: "swap",
  weight: "100 900",
  style: "normal",
  variable: "--font-inter",
  fallback: ["system-ui", "Arial", "sans-serif"],
  preload: true,
});

export function generateMetadata(): Metadata {
  const siteName = getSiteName();
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: `${siteName} - Android App & Utility Directory`,
      template: `%s | ${siteName}`,
    },
    description:
      "A curated directory of Android apps, games and tools with version history, screenshots, mod info and direct external download links.",
    applicationName: siteName,
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} scroll-smooth`}>
      <body className="min-h-screen bg-ink-950 font-sans text-ink-50 antialiased">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="aurora aurora-a" />
          <div className="aurora aurora-b" />
          <div className="aurora aurora-c" />
          <div className="aurora aurora-d" />
          <div className="aurora aurora-e" />
        </div>
        <JsonLd data={websiteJsonLd()} />
        {children}
        <AdsterraPopunder />
        <AdsterraSocialBar />
      </body>
    </html>
  );
}
