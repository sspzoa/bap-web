import { afterEach, beforeEach, expect, setSystemTime, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteSelectView } from "@/shared/components/siteSelectView";
import { SiteSwitcher } from "@/shared/components/siteSwitcher";
import { mealQueryKey } from "@/shared/lib/queryKeys";
import type { MealFetchResult, SitePresentation } from "@/shared/types/index";
import { SiteProvider } from "@/sites/context";

function site(id: string, campus: string): SitePresentation {
  return {
    id,
    basePath: `/${id}`,
    webPath: `/web/${id}`,
    name: `${id} 식당`,
    schoolName: `${campus} ${id}`,
    campus,
    description: "",
    keywords: [],
    features: { foodSearch: false },
    meals: [
      { id: "lunch", title: "중식", activeUntilHour: 14 },
      { id: "dinner", title: "석식", activeUntilHour: 20 },
    ].map((slot) => ({
      ...slot,
      operatingHours: null,
      icon: "/icon/lunch.svg",
      background: `/img/${campus}-${slot.id}.svg`,
    })),
  };
}

const catalog = [site("school", "바다고"), site("north", "하늘대"), site("south", "하늘대")];

function served(...items: string[]): MealFetchResult {
  const meals = ["lunch", "dinner"].map((id) => ({
    id,
    title: id,
    operatingHours: null,
    kcal: null,
    image: null,
    groups: [{ id: "main", label: null, price: null, items: items.map((item) => `${id} ${item}`) }],
  }));
  return { data: { meals }, error: null, isError: false };
}

function render(view: React.ReactNode, menus: Record<string, [date: string, MealFetchResult]> = {}, current?: string) {
  const client = new QueryClient();
  for (const [id, [date, result]] of Object.entries(menus)) client.setQueryData(mealQueryKey(id, date), result);
  const selected = catalog.find(({ id }) => id === current) ?? null;
  const html = renderToStaticMarkup(
    <SiteProvider site={selected} catalog={catalog}>
      <QueryClientProvider client={client}>{view}</QueryClientProvider>
    </SiteProvider>,
  );
  client.clear();
  return html;
}

// 2027-01-04 17:00 in Seoul: dinner is the current meal.
beforeEach(() => setSystemTime(new Date("2027-01-04T08:00:00Z")));
afterEach(() => setSystemTime());

test("the phone header names the current cafeteria and lists its own campus first", () => {
  const html = render(<SiteSwitcher />, {}, "south");
  expect(html).toContain('aria-label="식당 바꾸기, 현재 south 식당"');
  expect(html.indexOf(">하늘대</h3>")).toBeGreaterThan(0);
  expect(html.indexOf(">하늘대</h3>")).toBeLessThan(html.indexOf(">바다고</h3>"));
  expect(html.indexOf('href="/web/north"')).toBeLessThan(html.indexOf('href="/web/south"'));
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  expect(html).toMatch(/href="\/web\/south" aria-current="page"/);
  // Closed or not, the other cafeterias stay reachable as plain links.
  for (const { id } of catalog) expect(html).toContain(`href="/web/${id}"`);
  expect(html).toContain('href="/?home=1"');
});

test("the closed switcher exposes its dialog, title, and a keyboard dismiss action", () => {
  const html = render(<SiteSwitcher />, {}, "north");
  const dialogId = html.match(/aria-controls="([^"]+)"/)?.[1];
  const titleId = html.match(/<dialog[^>]*aria-labelledby="([^"]+)"/)?.[1];
  expect(dialogId).toBeDefined();
  expect(titleId).toBeDefined();
  expect(html).toContain('aria-haspopup="dialog"');
  expect(html).toContain('aria-expanded="false"');
  expect(html).toContain(`<dialog id="${dialogId}"`);
  expect(html).toContain(`<h2 id="${titleId}"`);
  expect(html).toContain('aria-label="식당 목록 닫기"');
});

test("before opening, a cached menu does not change the switcher's initial markup", () => {
  const empty = render(<SiteSwitcher />, {}, "north");
  const cached = render(<SiteSwitcher />, { north: ["2027-01-04", served("비빔밥")] }, "north");
  expect(cached).toBe(empty);
});

test("home shows each campus once, with its evening art and what every cafeteria serves now", () => {
  const html = render(<SiteSelectView />, {
    north: ["2027-01-04", served("비빔밥", "장국")],
    south: ["2027-01-04", { data: { meals: [] }, error: null, isError: false }],
  });
  expect(html.match(/<h2\b/g)).toHaveLength(2);
  expect(html).toContain("식당 2곳");
  expect(html).toContain('src="/img/하늘대-dinner.svg"');
  expect(html).toContain('src="/img/바다고-dinner.svg"');
  expect(html).toContain("dinner 비빔밥, dinner 장국");
  expect(html).not.toContain("lunch 비빔밥");
  expect(html).toContain("식단 운영이 없어요");
  // The cafeteria that has not answered yet keeps its place with a placeholder.
  expect(html.match(/animate-pulse/g)).toHaveLength(1);
});

test("after the last meal the preview moves on to tomorrow and says so", () => {
  setSystemTime(new Date("2027-01-04T12:00:00Z"));
  const html = render(<SiteSelectView />, {
    north: ["2027-01-05", served("비빔밥")],
    south: ["2027-01-05", { data: null, error: "식단 정보가 없어요", isError: true }],
  });
  expect(html).toContain("내일 중식");
  expect(html).toContain("lunch 비빔밥");
  expect(html).toContain("식단 정보가 없어요");
});
