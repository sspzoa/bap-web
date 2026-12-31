import { type QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { MEAL_ERROR_MESSAGES } from "@/shared/lib/mealErrors";
import { type InitialMeal, mealQueryOptions } from "@/shared/lib/queryKeys";
import type { SitePresentation } from "@/shared/types/index";
import { shiftMealDate } from "@/shared/utils/dateUtils";
import { useSite } from "@/sites/context";

export function scheduleMealPrefetch(
  client: QueryClient,
  site: Pick<SitePresentation, "id" | "basePath">,
  date: string,
) {
  // Give rapid navigation time to settle before starting speculative requests.
  const timer = setTimeout(() => {
    if (globalThis.document?.hidden) return;
    for (const offset of [-1, 1]) {
      void client.prefetchQuery(mealQueryOptions(site, shiftMealDate(date, offset)));
    }
  }, 200);
  return () => clearTimeout(timer);
}

export function useMealQuery(date: string, initial: InitialMeal) {
  const site = useSite();
  const queryClient = useQueryClient();
  const { data: result, isLoading, isError, isFetching } = useQuery(mealQueryOptions(site, date, initial));
  const ready = !isFetching && !isError && result?.isError === false;

  useEffect(() => {
    if (ready) return scheduleMealPrefetch(queryClient, site, date);
  }, [date, queryClient, site, ready]);

  return {
    meals: result?.data?.meals,
    isLoading,
    isError: isError || result?.isError === true,
    errorMessage: result?.error || MEAL_ERROR_MESSAGES.noMealData,
  };
}
