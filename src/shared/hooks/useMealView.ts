import { useCallback, useEffect, useState } from "react";
import type { MealSlotMeta } from "@/shared/types/index";
import { shiftMealDate } from "@/shared/utils/dateUtils";
import { getMealSchedule, getMealTiming, type MealTiming } from "@/shared/utils/mealTimingUtils";

export type PhotoRequest =
  | { kind: "meal"; title: string; image: string; date: string }
  | { kind: "search"; foodName: string };

interface MealView extends MealTiming {
  automatic: boolean;
  photo: PhotoRequest | null;
}

export function syncMealView(view: MealView, next: MealTiming): MealView {
  if (!view.automatic || (view.date === next.date && view.slotIndex === next.slotIndex)) return view;
  return { ...next, automatic: true, photo: view.date === next.date ? view.photo : null };
}

export function useMealView(slots: MealSlotMeta[], initial: MealTiming) {
  const [view, setView] = useState<MealView>({ ...initial, automatic: true, photo: null });

  useEffect(() => {
    if (!view.automatic) return;

    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const { timing, delayMs } = getMealSchedule(slots);
      setView((current) => syncMealView(current, timing));
      timer = window.setTimeout(sync, delayMs);
    }

    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [view.automatic, slots]);

  const moveDay = useCallback((days: number) => {
    setView((current) => ({ ...current, date: shiftMealDate(current.date, days), automatic: false, photo: null }));
  }, []);

  const resetToToday = useCallback(() => {
    const timing = getMealTiming(slots);
    setView({ ...timing, automatic: true, photo: null });
    return timing.slotIndex;
  }, [slots]);

  const openPhoto = useCallback((photo: PhotoRequest) => setView((current) => ({ ...current, photo })), []);
  const closePhoto = useCallback(() => setView((current) => ({ ...current, photo: null })), []);

  return { ...view, moveDay, resetToToday, openPhoto, closePhoto };
}
