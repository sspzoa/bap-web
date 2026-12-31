import type { MealSlotMeta } from "@/shared/types/index";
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
