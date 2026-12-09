import { describe, expect, test } from "bun:test";
import { adSlotFrameClass, adSlotVisibilityClass, mealTrioLayout } from "@/shared/lib/adSlot";

describe("ad slot box", () => {
  test("keeps the banner sizes and the 800px switch", () => {
    expect(adSlotFrameClass("mobile")).toBe("h-[100px] w-[320px]");
    expect(adSlotFrameClass("desktop")).toBe("h-[90px] w-[728px]");
    expect(adSlotVisibilityClass("mobile")).toBe("flex min-[800px]:hidden");
    expect(adSlotVisibilityClass("desktop")).toBe("hidden min-[800px]:flex");
    expect(adSlotVisibilityClass("desktop", "from-1200")).toBe("hidden min-[1200px]:flex");
    expect(adSlotVisibilityClass("desktop", "from-800-until-1200")).toBe("hidden min-[800px]:flex min-[1200px]:hidden");
  });
});

describe("mealTrioLayout", () => {
  test("keeps the ad row under lunch and dinner when a desktop ad exists", () => {
    const layout = mealTrioLayout(true);
    expect(layout.wrapperClass).toContain("min-[1200px]:grid-rows-[minmax(0,1fr)_auto]");
    expect(layout.spanFirstCard).toBe(true);
    expect(layout.bottomAdSpan).toBe("from-800-until-1200");
    expect(layout.wideGrid).toBe(true);
  });

  test("drops the ad row and the breakfast row span without a desktop ad", () => {
    const layout = mealTrioLayout(false);
    expect(layout.wrapperClass).toBe("contents");
    expect(layout.spanFirstCard).toBe(false);
    expect(layout.bottomAdSpan).toBe("from-800");
    expect(layout.wideGrid).toBe(false);
  });
});
