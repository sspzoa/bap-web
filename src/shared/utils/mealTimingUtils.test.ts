import { describe, expect, test } from "bun:test";
import { syncMealView } from "@/shared/hooks/useMealView";
import type { MealSlotMeta } from "@/shared/types/index";
import { formatMealDate, getSeoulDateTime, shiftMealDate } from "@/shared/utils/dateUtils";
import { slotPosition } from "@/shared/utils/mealCarousel";
import { getMealSchedule, getMealTiming } from "@/shared/utils/mealTimingUtils";

const slots: MealSlotMeta[] = [8, 14, 20].map((activeUntilHour) => ({
  id: `meal-${activeUntilHour}`,
  title: "한 끼",
  icon: "/icon/utensils.svg",
  background: "/img/dinner.svg",
  activeUntilHour,
  operatingHours: null,
}));

describe("meal display time in Seoul", () => {
  test("reads the date and slot at the same instant, without caching across hour boundaries", () => {
    const at = (time: string) => getMealTiming(slots, new Date(`2026-12-31T${time}+09:00`));
    expect(at("07:59:59")).toEqual({ date: "2026-12-31", slotIndex: 0 });
    expect(at("08:00:00")).toEqual({ date: "2026-12-31", slotIndex: 1 });
    expect(at("14:00:00")).toEqual({ date: "2026-12-31", slotIndex: 2 });
    expect(at("19:59:59")).toEqual({ date: "2026-12-31", slotIndex: 2 });
    expect(at("20:00:00")).toEqual({ date: "2027-01-01", slotIndex: 0 });
    expect(at("23:59:59")).toEqual({ date: "2027-01-01", slotIndex: 0 });
  });

  test("midnight is 00:00 in Seoul and does not advance to the following day again", () => {
    const midnight = new Date("2026-12-31T15:00:00Z");
    expect(getSeoulDateTime(midnight)).toEqual({ date: "2027-01-01", hour: 0 });
    expect(getMealTiming(slots, midnight)).toEqual({ date: "2027-01-01", slotIndex: 0 });
  });

  test("slot selection follows the school's catalog, including two or no slots", () => {
    const now = new Date("2026-12-31T07:00:00Z");
    expect(getMealTiming(slots.slice(1), now).slotIndex).toBe(1);
    expect(getMealTiming([], now).slotIndex).toBe(0);
  });

  test("wakes only at the next catalog boundary or midnight, with no hardcoded dinner hour", () => {
    const shortDay = slots.slice(0, 2);
    const justBefore = new Date("2026-12-31T13:59:59.999+09:00");
    expect(getMealSchedule(shortDay, justBefore)).toEqual({
      timing: { date: "2026-12-31", slotIndex: 1 },
      delayMs: 1,
    });
    expect(getMealSchedule(shortDay, new Date("2026-12-31T14:00:00+09:00"))).toEqual({
      timing: { date: "2027-01-01", slotIndex: 0 },
      delayMs: 10 * 3_600_000,
    });
    const lateDay = [...slots, { ...slots[2], id: "night", activeUntilHour: 24 }];
    expect(getMealSchedule(lateDay, new Date("2026-12-31T23:45:00+09:00"))).toEqual({
      timing: { date: "2026-12-31", slotIndex: 3 },
      delayMs: 15 * 60_000,
    });
  });

  test("resuming after missed boundaries preserves manual dates and closes old-day searches in automatic mode", () => {
    const view = {
      date: "2026-12-31",
      slotIndex: 0,
      photo: { kind: "search" as const, foodName: "떡국" },
      automatic: true,
    };
    const next = { date: "2027-01-03", slotIndex: 2 };
    const manual = { ...view, automatic: false };
    expect(syncMealView(manual, next)).toBe(manual);
    expect(syncMealView(view, view)).toBe(view);
    expect(syncMealView(view, { date: view.date, slotIndex: 1 }).photo).toBe(view.photo);
    expect(syncMealView(view, next)).toEqual({ ...next, automatic: true, photo: null });
  });

  test("previous, next, and weekday labels remain calendar-based across timezones", () => {
    expect(shiftMealDate("2027-01-01", -1)).toBe("2026-12-31");
    expect(shiftMealDate("2028-02-28", 1)).toBe("2028-02-29");
    expect(shiftMealDate("2028-03-01", -1)).toBe("2028-02-29");
    expect(shiftMealDate("2026-03-08", 1)).toBe("2026-03-09");
    expect(formatMealDate("2027-01-01")).toBe("1월 1일 금요일");
  });
});

describe("mobile meal carousel", () => {
  test("projects the scrollable range onto slot positions for background blending", () => {
    expect(slotPosition(525, 700, 3)).toBe(1.5);
    expect(slotPosition(350, 700, 3)).toBe(1);
    expect(slotPosition(175, 700, 2)).toBe(0.25);
  });

  test("clamps overscroll, a single card, and unmeasured containers", () => {
    expect(slotPosition(-5, 700, 3)).toBe(0);
    expect(slotPosition(705, 700, 3)).toBe(2);
    expect(slotPosition(350, 700, 1)).toBe(0);
    expect(slotPosition(0, 0, 2)).toBe(0);
    expect(slotPosition(0, 0, 0)).toBe(0);
  });
});
