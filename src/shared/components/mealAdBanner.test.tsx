import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MealAdBanner, MealAdsProvider } from "@/shared/components/mealAdBanner";
import { SiteSelectView } from "@/shared/components/siteSelectView";
import type { SitePresentation } from "@/shared/types/index";
import { SiteProvider } from "@/sites/context";

function renderMealAds(siteId: string | null) {
  const site: SitePresentation | null = siteId
    ? {
        id: siteId,
        basePath: `/${siteId}`,
        name: "학식",
        schoolName: "학교",
        keywords: [],
        description: "",
        features: { foodSearch: false },
        meals: [],
      }
    : null;
  return renderToStaticMarkup(
    <SiteProvider site={site} catalog={site ? [site] : []}>
      <MealAdsProvider>
        <MealAdBanner placement="mobile" mealId="lunch" flush />
        <MealAdBanner placement="desktop" flush />
      </MealAdsProvider>
    </SiteProvider>,
  );
}

describe("MealAdBanner", () => {
  const original = process.env.NEXT_PUBLIC_ADS_ENABLED;

  function restoreAdsFlag() {
    if (original === undefined) {
      delete process.env.NEXT_PUBLIC_ADS_ENABLED;
      return;
    }
    process.env.NEXT_PUBLIC_ADS_ENABLED = original;
  }

  test("디미고 renders no banner, slot, or inquiry chip when ads are off", () => {
    delete process.env.NEXT_PUBLIC_ADS_ENABLED;
    try {
      const html = renderMealAds("kdmhs");
      expect(html).toBe("");
      expect(html).not.toContain("/c/kdmhs/");
      expect(html).not.toContain("제휴 광고 문의");
      expect(html).not.toContain("h-[100px]");
      expect(html).not.toContain("h-[90px]");
    } finally {
      restoreAdsFlag();
    }
  });

  test("디미고 keeps the Growdrill partner banners when NEXT_PUBLIC_ADS_ENABLED=true", () => {
    process.env.NEXT_PUBLIC_ADS_ENABLED = "true";
    try {
      const html = renderMealAds("kdmhs");
      expect(html).toContain('src="/c/kdmhs/narrow"');
      expect(html).toContain('src="/c/kdmhs/wide"');
      expect(html).toContain("utm_content=mobile-lunch");
      expect(html).toContain("utm_content=pc");
    } finally {
      restoreAdsFlag();
    }
  });

  test("other schools render no ad slot, notice, AdFit, or AdSense unit", () => {
    process.env.NEXT_PUBLIC_ADS_ENABLED = "true";
    try {
      expect(renderMealAds("dgu")).toBe("");
      expect(renderMealAds(null)).toBe("");
    } finally {
      restoreAdsFlag();
    }
  });
});

describe("SiteSelectView", () => {
  test("home has no ad slot", () => {
    const html = renderToStaticMarkup(
      <SiteProvider site={null} catalog={[]}>
        <SiteSelectView />
      </SiteProvider>,
    );
    expect(html).toContain("식당 목록을 불러오지 못했어요");
    expect(html).toContain("다시 시도");
    expect(html).not.toContain('aria-label="광고"');
    expect(html).not.toContain("kakao_ad_area");
    expect(html).not.toContain("광고가 게시될 예정");
    expect(html).not.toContain("adsbygoogle");
  });
});
