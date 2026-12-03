import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Toaster } from "sonner";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Providers } from "@/components/providers/StoreProvider";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSite } from "@/lib/api";
import { SITE_URL } from "@/lib/config";
import { organizationLd, websiteLd } from "@/lib/jsonld";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz"] });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${site.site_name} — ${site.tagline}`, template: `%s | ${site.site_name}` },
    description: site.default_meta_description,
    applicationName: site.site_name,
    alternates: { types: { "application/rss+xml": [{ url: "/blog/rss.xml", title: `${site.site_name} Journal` }] } },
    openGraph: { type: "website", siteName: site.site_name, locale: "en_US" },
    twitter: { card: "summary_large_image", site: site.twitter_handle ? `@${site.twitter_handle}` : undefined },
    robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const site = await getSite();
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <JsonLd data={[organizationLd(site), websiteLd(site)]} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-zinc-900 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <Providers>
          <Header />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </Providers>
        <Toaster position="bottom-right" richColors closeButton toastOptions={{ className: "!rounded-2xl" }} />
      </body>
    </html>
  );
}
