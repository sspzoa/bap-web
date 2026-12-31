import { queryOptions } from "@tanstack/react-query";
import { fetchMealData } from "@/shared/lib/mealService";
import type { MealFetchResult, SitePresentation } from "@/shared/types/index";

export interface InitialMeal {
  siteId: string;
  date: string;
  fetchedAt: number;
  result: MealFetchResult;
}

export const MEAL_QUERY_STALE_TIME = 300_000;

export function mealQueryKey(siteId: string, date: string) {
  return ["mealData", siteId, date] as const;
}

export function foodImageQueryKey(siteId: string, foodName: string) {
  return ["foodImage", siteId, foodName] as const;
}

export function mealQueryOptions(site: Pick<SitePresentation, "id" | "basePath">, date: string, initial?: InitialMeal) {
  const seed = initial?.siteId === site.id && initial.date === date ? initial : undefined;
  return queryOptions({
    queryKey: mealQueryKey(site.id, date),
    queryFn: ({ signal }) => fetchMealData(site.basePath, date, signal),
    initialData: seed?.result,
    initialDataUpdatedAt: seed?.fetchedAt,
    staleTime: MEAL_QUERY_STALE_TIME,
    retry: false,
  });
}
