import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { BRAND } from "@/sites/config";
import { SiteProvider } from "@/sites/context";
import { getCurrentSite } from "@/sites/server";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getCurrentSite();
  const name = site?.name ?? BRAND.title;
  const description = site?.description ?? BRAND.tagline;

  return {
    metadataBase: new URL(BRAND.url),
    title: site ? { default: name, template: `%s | ${name}` } : name,
    description,
    applicationName: name,
    keywords: site?.keywords ?? ["식단", "급식", "학식", "구내식당", BRAND.title],
    alternates: { canonical: BRAND.url },
    robots: site ? { index: true, follow: true } : undefined,
    appleWebApp: site ? { capable: true, title: name, statusBarStyle: "black-translucent" } : undefined,
    verification: site?.googleSiteVerification ? { google: site.googleSiteVerification } : undefined,
    openGraph: { type: "website", locale: "ko_KR", url: BRAND.url, siteName: name, title: name, description },
    twitter: { card: "summary_large_image", title: name, description },
  };
}

export const viewport: Viewport = {
  themeColor: "#1a120c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

function JsonLd({ name, description, url }: { name: string; description: string; url: string }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url,
    applicationCategory: "LifestyleApplication",
    inLanguage: "ko",
  };

  return <script type="application/ld+json">{JSON.stringify(schema).replace(/</g, "\\u003c")}</script>;
}

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const { site, catalog } = await getCurrentSite();

  return (
    <html lang="ko">
      <body className="antialiased">
        {site && <JsonLd name={site.name} description={site.description} url={BRAND.url} />}
        {process.env.VERCEL === "1" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
        <SiteProvider siteId={site?.id ?? null} site={site} catalog={catalog}>
          {children}
        </SiteProvider>
      </body>
    </html>
  );
}
