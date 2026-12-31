import type { Metadata } from "next";
import { siteUrl } from "@/shared/lib/sitePath";
import type { SitePresentation } from "@/shared/types/index";
import { BRAND } from "@/sites/config";

const homeTitle = `${BRAND.title} | 학교 급식·학식 식단표`;
const homeDescription =
  "학교와 식당을 선택해 날짜별 급식과 학식 메뉴를 확인하세요. 식당별로 코너와 가격, 운영시간을 함께 볼 수 있습니다.";

export function pageMetadata(site?: SitePresentation, verification?: string[]): Metadata {
  const title = site ? `${site.seoTitle ?? site.name} | ${BRAND.title}` : homeTitle;
  const description = site?.description || homeDescription;
  const url = siteUrl(site);
  const google = site?.googleSiteVerification ?? verification;
  const images = [{ url: new URL("/og.png", BRAND.url), width: 1200, height: 630, alt: BRAND.title }];
  return {
    title,
    description,
    applicationName: site?.name ?? BRAND.title,
    keywords: site?.keywords ?? ["식단표", "급식", "학식", BRAND.title],
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    appleWebApp: site ? { capable: true, title: site.name, statusBarStyle: "black-translucent" } : undefined,
    verification: google?.length ? { google } : undefined,
    openGraph: { type: "website", locale: "ko_KR", url, siteName: BRAND.title, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function JsonLd({ site, catalog }: { site?: SitePresentation; catalog: SitePresentation[] }) {
  const home = { "@type": "WebSite", name: BRAND.title, url: siteUrl(), inLanguage: "ko" };
  const schema = site
    ? {
        "@type": "WebPage",
        name: site.seoTitle ?? site.name,
        description: site.description,
        url: siteUrl(site),
        inLanguage: "ko",
        isPartOf: home,
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: BRAND.title, item: siteUrl() },
            { "@type": "ListItem", position: 2, name: site.name, item: siteUrl(site) },
          ],
        },
      }
    : {
        ...home,
        description: homeDescription,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: catalog.map((entry, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: entry.name,
            url: siteUrl(entry),
          })),
        },
      };
  const json = JSON.stringify({ "@context": "https://schema.org", ...schema }).replace(/</g, "\\u003c");
  return <script type="application/ld+json">{json}</script>;
}
