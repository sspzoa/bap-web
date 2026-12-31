import { expect, test } from "bun:test";
import type { MealFetchResult, PublicMeal } from "@/shared/types/index";
import { mealPreview, summarizeMeal } from "@/shared/utils/mealSummary";

function meal(...corners: string[][]): PublicMeal {
  return {
    id: "lunch",
    title: "중식",
    operatingHours: null,
    kcal: null,
    image: null,
    groups: corners.map((items, index) => ({ id: String(index), label: null, price: null, items })),
  };
}

test("every corner's main dish comes before any side dish", () => {
  expect(summarizeMeal(meal(["떡만둣국", "쌀밥", "배추김치"], ["카레라이스", "스파게티"]))).toBe(
    "떡만둣국, 카레라이스, 쌀밥, 스파게티, 배추김치",
  );
});

test("empty corners and blank items leave no gaps", () => {
  expect(summarizeMeal(meal([], ["흑미밥", "", "장국"]))).toBe("흑미밥, 장국");
  expect(summarizeMeal(meal([], []))).toBe("");
  expect(summarizeMeal(meal())).toBe("");
});

test("a photo without dish names is still a served meal", () => {
  const photo = { ...meal([" "]), image: "/photo.jpg" };
  const result: MealFetchResult = { data: { meals: [photo] }, error: null, isError: false };
  expect(mealPreview("lunch", "중식", result)).toEqual({
    label: "중식",
    text: "식단 사진이 있어요",
    isServed: true,
  });
  expect(mealPreview("dinner", "석식", result)).toEqual({
    label: "석식",
    text: "식단 운영이 없어요",
    isServed: false,
  });
});
