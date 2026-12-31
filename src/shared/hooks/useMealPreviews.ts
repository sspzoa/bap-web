import { useQueries } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { watchMealClock } from "@/shared/lib/mealClock";
import { mealQueryOptions } from "@/shared/lib/queryKeys";
import type { SitePresentation } from "@/shared/types/index";
import { type MealPreview, mealPreview } from "@/shared/utils/mealSummary";
import { getPreviewSchedule } from "@/shared/utils/mealTimingUtils";

/** One clock for the whole list. The detail page and these rows share the same meal cache. */
export function useMealPreviews(catalog: SitePresentation[], enabled = true): ReadonlyMap<string, MealPreview> {
  const [list, setList] = useState(() => ({
    active: enabled,
    entries: enabled ? getPreviewSchedule(catalog).entries : [],
  }));

  useEffect(() => {
    if (!enabled) {
      // Keep the last rows visible during the exit animation, without observing or fetching them.
      setList((current) => (current.active ? { ...current, active: false } : current));
      return;
    }
    return watchMealClock((now) => {
      const { entries, delayMs } = getPreviewSchedule(catalog, now);
      setList({ active: true, entries });
      return delayMs;
    });
  }, [catalog, enabled]);

  // On reopen, subscribe only once the clock has selected fresh keys for today's menus.
  const active = enabled && list.active;
  const results = useQueries({
    subscribed: active,
    queries: list.entries.map(({ site, date }) => ({ ...mealQueryOptions(site, date), enabled: active })),
  });
  const previews = new Map<string, MealPreview>();
  list.entries.forEach(({ site, slot, label }, index) => {
    const result = results[index].data;
    if (result) previews.set(site.id, mealPreview(slot.id, label, result));
  });
  return previews;
}
