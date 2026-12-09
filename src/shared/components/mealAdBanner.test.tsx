import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MealAdBanner, MealAdsProvider } from "@/shared/components/mealAdBanner";
import { SiteSelectView } from "@/shared/components/siteSelectView";
import { SiteProvider } from "@/sites/context";

function renderMealAds(siteId: string | null) {
  return renderToStaticMarkup(
    <SiteProvider siteId={siteId} site={null} catalog={[]}>
      <MealAdsProvider>
        <MealAdBanner placement="mobile" mealId="lunch" flush />
        <MealAdBanner placement="desktop" flush />
      </MealAdsProvider>
    </SiteProvider>,
  );
}

describe("MealAdBanner", () => {
  test("디미고 keeps the Growdrill partner banners", () => {
    const html = renderMealAds("kdmhs");
    expect(html).toContain('src="/c/kdmhs/narrow"');
    expect(html).toContain('src="/c/kdmhs/wide"');
    expect(html).toContain("utm_content=mobile-lunch");
    expect(html).toContain("utm_content=pc");
  });

  test("other schools render no ad slot, notice, AdFit, or AdSense unit", () => {
    expect(renderMealAds("dgu")).toBe("");
    expect(renderMealAds(null)).toBe("");
  });
});

describe("SiteSelectView", () => {
  test("home has no ad slot", () => {
    const html = renderToStaticMarkup(
      <SiteProvider siteId={null} site={null} catalog={[]}>
        <SiteSelectView />
      </SiteProvider>,
    );
    expect(html).not.toContain('aria-label="광고"');
    expect(html).not.toContain("kakao_ad_area");
    expect(html).not.toContain("광고가 게시될 예정");
    expect(html).not.toContain("adsbygoogle");
  });
});
