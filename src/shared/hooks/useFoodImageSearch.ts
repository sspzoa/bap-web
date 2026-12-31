import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { searchFoodImage } from "@/shared/lib/mealService";
import { foodImageQueryKey, MEAL_QUERY_STALE_TIME } from "@/shared/lib/queryKeys";
import { useSite } from "@/sites/context";

export function useFoodImageSearch(foodName: string, onClose: () => void) {
  const site = useSite();
  const { data, isError, isFetching } = useQuery({
    queryKey: foodImageQueryKey(site.id, foodName),
    queryFn: ({ signal }) => searchFoodImage(site.basePath, foodName, signal),
    enabled: Boolean(foodName && site.features.foodSearch),
    staleTime: MEAL_QUERY_STALE_TIME,
    retry: false,
  });

  const openedFallback = useRef(false);
  const openExternal = useCallback(() => {
    if (openedFallback.current) return;
    openedFallback.current = true;
    window.open(
      `https://search.naver.com/search.naver?ssc=tab.image.all&where=image&sm=tab_jum&query=${encodeURIComponent(foodName)}`,
      "_blank",
      "noopener,noreferrer",
    );
    onClose();
  }, [foodName, onClose]);

  useEffect(() => {
    if (!isFetching && (isError || data === null)) openExternal();
  }, [data, isError, isFetching, openExternal]);

  return { result: data, openExternal };
}
