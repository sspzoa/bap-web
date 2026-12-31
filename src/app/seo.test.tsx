import { expect, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { JsonLd, pageMetadata } from "@/app/seo";
import { SiteSelectView } from "@/shared/components/siteSelectView";
import { findSiteByPath, sitePath, siteUrl } from "@/shared/lib/sitePath";
import type { SitePresentation } from "@/shared/types/index";
import { BRAND } from "@/sites/config";
import { SiteProvider } from "@/sites/context";

const canteen: SitePresentation = {
  id: "campus-cafe",
  basePath: "/campus-cafe",
  webPath: "/campus/cafe",
  name: "학생식당",
  schoolName: "학교",
  seoTitle: "학교 학생식당 메뉴",
  description: "1층의 점심과 저녁 식단입니다.",
  keywords: ["학식"],
  features: { foodSearch: false },
  meals: [],
};
const fallback = {
  ...canteen,
  id: "school",
  name: "학교 급식",
  basePath: "/school",
  webPath: undefined,
  seoTitle: undefined,
};
const catalog = [canteen, fallback];

test("canonical, Open Graph and structured URLs refer to the same cafeteria", () => {
  const url = new URL("/campus/cafe", BRAND.url).href;
  const metadata = pageMetadata(canteen);
  expect(metadata.alternates?.canonical).toBe(url);
  expect(metadata.openGraph?.url).toBe(url);
  expect(metadata.title).toBe(`학교 학생식당 메뉴 | ${BRAND.title}`);
  expect(metadata.description).toBe(canteen.description);
  expect(metadata.title).not.toBe(pageMetadata(fallback).title);
  expect(pageMetadata().alternates?.canonical).toBe(siteUrl());
  const html = renderToStaticMarkup(<JsonLd site={canteen} catalog={catalog} />);
  const page = JSON.parse(html.slice(html.indexOf(">") + 1, html.indexOf("</script>")));
  expect(page.url).toBe(url);
  expect(page.breadcrumb.itemListElement[1].item).toBe(url);
});

test("the picker renders direct links in HTML, including the fallback address for older providers", () => {
  const html = renderToStaticMarkup(
    <SiteProvider site={null} catalog={catalog}>
      <QueryClientProvider client={new QueryClient()}>
        <SiteSelectView />
      </QueryClientProvider>
    </SiteProvider>,
  );
  for (const site of catalog) expect(html).toContain(`href="${sitePath(site)}"`);
  expect(html).not.toContain("/?site=");
  expect(findSiteByPath(catalog, ["campus", "cafe"])).toBe(canteen);
  expect(findSiteByPath(catalog, ["school"])).toBe(fallback);
  for (const parts of [["campus/cafe"], ["campus-cafe"], ["campus", "cafe", "extra"], ["other"]]) {
    expect(findSiteByPath(catalog, parts)).toBeNull();
  }
});

test("catalog text cannot terminate the JSON-LD script", () => {
  const html = renderToStaticMarkup(<JsonLd catalog={[{ ...canteen, name: "</script><script>bad()" }]} />);
  expect(html).not.toContain("<script>bad()");
  expect(html).toContain(siteUrl(canteen));
});
