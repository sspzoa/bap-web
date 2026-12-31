import { describe, expect, jest, spyOn, test } from "bun:test";
import { QueryClient } from "@tanstack/react-query";
import { scheduleMealPrefetch } from "@/shared/hooks/useMealQuery";
import { type InitialMeal, MEAL_QUERY_STALE_TIME, mealQueryKey, mealQueryOptions } from "@/shared/lib/queryKeys";

const site = { id: "sample", basePath: "/sample" };
const initial: InitialMeal = {
  siteId: site.id,
  date: "2027-01-01",
  fetchedAt: Date.now(),
  result: { data: { meals: [] }, isError: false, error: null },
};

describe("meal query hydration", () => {
  test("uses the server's result without another fetch for the matching school and date", async () => {
    const client = new QueryClient();
    const result = await client.fetchQuery({
      ...mealQueryOptions(site, initial.date, initial),
      queryFn: () => {
        throw new Error("Unexpected fetch during hydration");
      },
    });
    expect(result).toEqual(initial.result);
    client.clear();
  });

  test("returning after eviction does not give the old server payload a new freshness window", async () => {
    const client = new QueryClient();
    const stale = { ...initial, fetchedAt: Date.now() - MEAL_QUERY_STALE_TIME - 1 };
    const refreshed = { data: null, error: "휴무", isError: true } as const;
    const result = await client.fetchQuery({
      ...mealQueryOptions(site, initial.date, stale),
      queryFn: async () => refreshed,
    });
    expect(result).toEqual(refreshed);
    client.clear();
  });

  test("does not seed a different date, school, or adjacent-day prefetch", () => {
    const other = { id: "neighbor", basePath: "/neighbor" };
    const current = mealQueryOptions(site, initial.date, initial);
    const previous = mealQueryOptions(site, "2026-12-31", initial);
    const sameDayElsewhere = mealQueryOptions(other, initial.date, initial);
    expect(previous.initialData).toBeUndefined();
    expect(previous.queryKey).not.toEqual(current.queryKey);
    expect(sameDayElsewhere.initialData).toBeUndefined();
    expect(sameDayElsewhere.queryKey).not.toEqual(current.queryKey);
    expect(mealQueryOptions(site, initial.date).initialData).toBeUndefined();
  });
});

test("ten rapid date changes prefetch only the final two neighbors", () => {
  jest.useFakeTimers();
  const client = new QueryClient();
  const prefetch = spyOn(client, "prefetchQuery").mockResolvedValue(undefined);
  try {
    let cancel: (() => void) | undefined;
    for (let day = 10; day < 20; day++) {
      cancel?.();
      cancel = scheduleMealPrefetch(client, site, `2027-01-${day}`);
      jest.advanceTimersByTime(50);
    }
    expect(prefetch).not.toHaveBeenCalled();
    jest.advanceTimersByTime(200);
    expect(prefetch.mock.calls.map(([options]) => options.queryKey)).toEqual([
      mealQueryKey(site.id, "2027-01-18"),
      mealQueryKey(site.id, "2027-01-20"),
    ]);
  } finally {
    prefetch.mockRestore();
    client.clear();
    jest.useRealTimers();
  }
});
