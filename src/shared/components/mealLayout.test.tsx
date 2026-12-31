import { expect, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { ImagePopup } from "@/shared/components/imagePopup";
import MealLayout from "@/shared/components/mealLayout";
import { foodImageQueryKey } from "@/shared/lib/queryKeys";
import type { MealFetchResult, SitePresentation } from "@/shared/types/index";
import { SiteProvider } from "@/sites/context";

const site: SitePresentation = {
  id: "sample",
  basePath: "/sample",
  schoolName: "테스트 학교",
  name: "테스트 식당",
  description: "테스트 식단",
  keywords: [],
  features: { foodSearch: false },
  meals: ["early", "late"].map((id, index) => ({
    id,
    title: index === 0 ? "첫 끼" : "두 번째 끼니",
    activeUntilHour: index === 0 ? 14 : 20,
    operatingHours: null,
    icon: "/icon/utensils.svg",
    background: "/img/lunch.svg",
  })),
};

function renderMeals(result: MealFetchResult) {
  const initial = { siteId: site.id, date: "2027-01-01", result, fetchedAt: Date.now() };
  return renderToStaticMarkup(
    <SiteProvider site={site} catalog={[site]}>
      <QueryClientProvider client={new QueryClient()}>
        <MealLayout initial={initial} initialSlotIndex={1} />
      </QueryClientProvider>
    </SiteProvider>,
  );
}

test("the cafeteria name is the page heading, ahead of the meals", () => {
  const html = renderMeals({ data: null, isError: true, error: "식단 정보가 없어요" });
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(html).toContain(`<h1 class="sr-only">${site.name}</h1>`);
  expect(html.indexOf("<h1")).toBeLessThan(html.indexOf("<h2"));
});

test("SSR displays the requested date and all catalog slots in order even when one meal is missing", () => {
  const html = renderMeals({
    data: {
      meals: [
        {
          id: "late",
          title: "두 번째 끼니",
          operatingHours: null,
          image: null,
          kcal: null,
          groups: [{ id: "main", label: null, price: null, items: ["새해떡국"] }],
        },
      ],
    },
    isError: false,
    error: null,
  });

  expect(html).toContain("1월 1일 금요일");
  expect(html).toContain("--meal-position:1");
  expect(html).toContain('data-id="early"');
  expect(html.indexOf('data-id="early"')).toBeLessThan(html.indexOf('data-id="late"'));
  expect(html).toContain("식단 운영이 없어요");
  expect(html).toContain("새해떡국");
  // Without food search, dishes are plain text rather than buttons that open a photo.
  expect(html.slice(html.indexOf('data-id="early"'))).not.toContain('aria-haspopup="dialog"');
});

test("SSR keeps the API's error distinct from a missing meal slot", () => {
  const html = renderMeals({ data: null, isError: true, error: "식단 정보가 없어요" });
  expect(html).toContain("식단 정보가 없어요");
  expect(html).not.toContain("식단 운영이 없어요");
});

test("a card photo uses the selected day, while a matching food name still shows the historical search date", () => {
  const image = "/sample.jpg";
  const direct = renderToStaticMarkup(
    <ImagePopup request={{ kind: "meal", image, title: "점심", date: "2027-01-01" }} onClose={() => {}} />,
  );
  expect(direct).toContain("2027년 1월 1일 금요일");
  expect(direct).not.toContain("나왔던 메뉴예요");

  const client = new QueryClient();
  const searchable = { ...site, features: { foodSearch: true } };
  client.setQueryData(foodImageQueryKey(site.id, "점심"), {
    foodName: "점심",
    mealType: "점심",
    image,
    date: "2024-02-29",
  });
  const historical = renderToStaticMarkup(
    <SiteProvider site={searchable} catalog={[searchable]}>
      <QueryClientProvider client={client}>
        <ImagePopup request={{ kind: "search", foodName: "점심" }} onClose={() => {}} />
      </QueryClientProvider>
    </SiteProvider>,
  );
  expect(historical).toContain("2024년 2월 29일 목요일");
  expect(historical).toContain("중식으로 나왔던 메뉴예요");
  expect(historical).toContain('aria-label="사진 닫기"');
  client.clear();
});
