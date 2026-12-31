import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import { API_BASE_URL } from "@/shared/lib/apiBase";
import { fetchMealData, getMealDataServerSide, searchFoodImage } from "@/shared/lib/mealService";

const date = "2027-01-01";
const path = "/example";
const menu = { meals: [] };
const unavailable = { isError: true, data: null, error: null } as const;

describe("meal API", () => {
  afterEach(() => mock.restore());

  test("SSR and browser return the same menu, skipping the server cache and forwarding cancellation", async () => {
    const fetcher = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ date, data: menu }))
      .mockResolvedValueOnce(Response.json({ date, data: menu }));
    const { signal } = new AbortController();
    const server = await getMealDataServerSide(path, date);
    expect(server).toEqual({ isError: false, data: menu, error: null });
    expect(await fetchMealData(path, date, signal)).toEqual(server);
    expect(fetcher).toHaveBeenCalledWith(`${API_BASE_URL}${path}/${date}`, { cache: "no-store" });
    expect(fetcher).toHaveBeenCalledWith(`${API_BASE_URL}${path}/${date}`, { signal });
  });

  test("does not render a different day or malformed menu as today's data", async () => {
    const fetcher = spyOn(globalThis, "fetch");
    for (const payload of [{ data: menu, date: "2026-12-31" }, { date, data: { meals: [{}] } }, {}]) {
      fetcher.mockResolvedValueOnce(Response.json(payload));
      expect(await fetchMealData(path, date)).toEqual(unavailable);
    }
    fetcher.mockResolvedValueOnce(new Response("invalid JSON"));
    expect(await fetchMealData(path, date)).toEqual(unavailable);
  });

  test("keeps API closure messages but does not leak internal network errors", async () => {
    const error = "식단 운영이 없어요";
    spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ error }, { status: 404 }))
      .mockRejectedValueOnce(new Error("connection reset"));
    expect(await fetchMealData(path, date)).toEqual({ ...unavailable, error });
    expect(await getMealDataServerSide(path, date)).toEqual(unavailable);
  });

  test("encodes food names once and falls back when a match has no photo", async () => {
    const match = { foodName: "김치 & 밥", date, mealType: "lunch", image: "/menu.jpg" };
    const fetcher = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ ...match, requestId: "opaque" }))
      .mockResolvedValueOnce(Response.json({ ...match, image: "" }));
    expect(await searchFoodImage(path, match.foodName)).toEqual(match);
    expect(fetcher.mock.calls[0][0]).toBe(`${API_BASE_URL}${path}/search/${encodeURIComponent(match.foodName)}`);
    expect(await searchFoodImage(path, match.foodName)).toBeNull();
  });
});
