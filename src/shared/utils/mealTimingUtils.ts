import type { MealSlotMeta, SitePresentation } from "@/shared/types/index";
import { getSeoulDateTime, shiftMealDate } from "@/shared/utils/dateUtils";

export interface MealTiming {
  date: string;
  slotIndex: number;
}

const HOUR_MS = 3_600_000;

export function getMealSchedule(slots: MealSlotMeta[], now = new Date()) {
  const { date, hour } = getSeoulDateTime(now);
  const cutoff = slots.at(-1)?.activeUntilHour ?? 24;
  const tomorrow = hour >= cutoff;
  const active = slots.findIndex((slot) => hour < slot.activeUntilHour);
  const slotIndex = tomorrow ? 0 : Math.max(0, active);
  const nextHour = tomorrow ? 24 : Math.min(slots[slotIndex]?.activeUntilHour ?? 24, cutoff);

  return {
    timing: { date: tomorrow ? shiftMealDate(date, 1) : date, slotIndex },
    // Seoul's hour boundaries coincide with UTC hour boundaries.
    delayMs: (nextHour - hour) * HOUR_MS - (now.getTime() % HOUR_MS),
  };
}

export function getMealTiming(slots: MealSlotMeta[], now = new Date()): MealTiming {
  return getMealSchedule(slots, now).timing;
}

/** Refresh every row at the earliest cutoff. Midnight changes the label even if the query key stays the same. */
export function getPreviewSchedule(catalog: SitePresentation[], now = new Date()) {
  const today = getSeoulDateTime(now).date;
  let delayMs = 24 * HOUR_MS;
  const entries = catalog.flatMap((site) => {
    const schedule = getMealSchedule(site.meals, now);
    delayMs = Math.min(delayMs, schedule.delayMs);
    const { date, slotIndex } = schedule.timing;
    const slot = site.meals[slotIndex];
    if (!slot) return [];
    const label = date === today ? slot.title : `내일 ${slot.title}`;
    return [{ site, date, slot, label }];
  });
  return { entries, delayMs };
}
