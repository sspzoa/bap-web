import { API_BASE_URL } from "@/shared/lib/apiBase";
import {
  type MealFetchResult,
  type MealSearchResponse,
  mealResponseSchema,
  searchResponseSchema,
} from "@/shared/types/index";

const unavailable: MealFetchResult = { data: null, error: null, isError: true };

async function requestMeal(path: string, date: string, options: RequestInit): Promise<MealFetchResult> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}/${date}`, options);
    const body: unknown = await response.json();
    if (!response.ok) {
      const message = body && typeof body === "object" && "error" in body ? body.error : null;
      return { data: null, error: typeof message === "string" ? message : null, isError: true };
    }

    const parsed = mealResponseSchema.safeParse(body);
    if (!parsed.success || parsed.data.date !== date) return unavailable;
    return { data: parsed.data.data, error: null, isError: false };
  } catch (error) {
    if (options.signal?.aborted) throw error;
    return unavailable;
  }
}

export function fetchMealData(path: string, date: string, signal?: AbortSignal) {
  return requestMeal(path, date, { signal });
}

export function getMealDataServerSide(path: string, date: string) {
  return requestMeal(path, date, { cache: "no-store" });
}

export async function searchFoodImage(
  path: string,
  foodName: string,
  signal?: AbortSignal,
): Promise<MealSearchResponse | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}/search/${encodeURIComponent(foodName)}`, { signal });
    if (!response.ok) return null;
    const result = searchResponseSchema.safeParse(await response.json());
    return result.success ? result.data : null;
  } catch (error) {
    if (signal?.aborted) throw error;
    return null;
  }
}
