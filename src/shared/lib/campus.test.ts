import { expect, test } from "bun:test";
import { eveningArt, groupByCampus } from "@/shared/lib/campus";
import type { SitePresentation } from "@/shared/types/index";
import { getPreviewSchedule } from "@/shared/utils/mealTimingUtils";

function site(id: string, schoolName: string, campus?: string): SitePresentation {
  return {
    id,
    basePath: `/${id}`,
    name: id,
    schoolName,
    campus,
    description: "",
    keywords: [],
    features: { foodSearch: false },
    meals: ["lunch", "dinner"].map((slot) => ({
      id: slot,
      title: slot,
      operatingHours: null,
      icon: `/icon/${slot}.svg`,
      background: `/img/${id}-${slot}.svg`,
      activeUntilHour: slot === "lunch" ? 14 : 20,
    })),
  };
}

test("cafeterias on one campus form one group, in catalog order", () => {
  const catalog = [
    site("north", "하늘대학교 북관", "하늘대학교"),
    site("school", "바다고등학교"),
    site("south", "하늘대학교 남관", "하늘대학교"),
  ];
  expect(groupByCampus(catalog, "school").map(({ name }) => name)).toEqual(["바다고등학교", "하늘대학교"]);
  expect(groupByCampus(catalog).map(({ name, sites }) => [name, sites.map(({ id }) => id)])).toEqual([
    ["하늘대학교", ["north", "south"]],
    ["바다고등학교", ["school"]],
  ]);
});

test("a catalog without campuses still groups by school name", () => {
  const catalog = [site("a", "하늘대학교"), site("b", "하늘대학교"), site("c", "바다고등학교")];
  expect(groupByCampus(catalog).map(({ name, sites }) => [name, sites.length])).toEqual([
    ["하늘대학교", 2],
    ["바다고등학교", 1],
  ]);
  expect(groupByCampus([])).toEqual([]);
});

test("fixed backgrounds use the last meal's art", () => {
  expect(eveningArt(site("north", "하늘대학교"))).toBe("/img/north-dinner.svg");
});

test("one schedule follows distinct cafeteria cutoffs and relabels tomorrow's menu at midnight", () => {
  const late = site("late", "하늘대학교");
  const early = site("early", "하늘대학교");
  early.meals[1].activeUntilHour = 19;
  const at = (clock: string) => getPreviewSchedule([late, early], new Date(`2026-12-31T${clock}+09:00`));
  expect(at("18:59:59").delayMs).toBe(1000);
  const evening = at("19:00:00");
  expect(evening.delayMs).toBe(3_600_000);
  expect(evening.entries.map(({ date, label }) => [date, label])).toEqual([
    ["2026-12-31", "dinner"],
    ["2027-01-01", "내일 lunch"],
  ]);
  const before = at("23:59:59");
  const after = getPreviewSchedule([late, early], new Date("2027-01-01T00:00:00+09:00"));
  expect(before.delayMs).toBe(1000);
  expect(before.entries.map(({ date }) => date)).toEqual(after.entries.map(({ date }) => date));
  expect(before.entries.map(({ label }) => label)).toEqual(["내일 lunch", "내일 lunch"]);
  expect(after.entries.map(({ label }) => label)).toEqual(["lunch", "lunch"]);
});
