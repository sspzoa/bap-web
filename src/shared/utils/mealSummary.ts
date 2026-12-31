import { resolveMealSectionMessage } from "@/shared/lib/mealErrors";
import type { MealFetchResult, PublicMeal } from "@/shared/types/index";

/**
 * A whole meal on one line. Corners take turns, so each corner's main dish comes
 * before any side dish and survives when the line is cut short.
 */
export function summarizeMeal(meal: PublicMeal): string {
  const corners = meal.groups.map((group) => group.items.map((item) => item.trim()).filter(Boolean));
  const rounds = Math.max(0, ...corners.map((items) => items.length));
  return Array.from({ length: rounds }, (_, round) => corners.flatMap((items) => items[round] ?? []))
    .flat()
    .join(", ");
}

export interface MealPreview {
  label: string;
  text: string;
  isServed: boolean;
}

export function mealPreview(slotId: string, label: string, result: MealFetchResult): MealPreview {
  const meal = result.data?.meals.find(({ id }) => id === slotId);
  const summary = meal ? summarizeMeal(meal) : "";
  const status = resolveMealSectionMessage({
    isLoading: false,
    isError: result.isError,
    errorMessage: result.error,
    isEmpty: !summary && !meal?.image,
  });
  return { label, text: status ?? (summary || "식단 사진이 있어요"), isServed: status === null };
}
