import { afterEach, describe, expect, test } from "bun:test";
import { adsEnabled } from "@/shared/lib/adsEnabled";

const ORIGINAL = process.env.NEXT_PUBLIC_ADS_ENABLED;

afterEach(() => {
  if (ORIGINAL === undefined) {
    delete process.env.NEXT_PUBLIC_ADS_ENABLED;
    return;
  }
  process.env.NEXT_PUBLIC_ADS_ENABLED = ORIGINAL;
});

describe("adsEnabled", () => {
  test("stays off when the flag is unset or empty", () => {
    delete process.env.NEXT_PUBLIC_ADS_ENABLED;
    expect(adsEnabled()).toBe(false);
    process.env.NEXT_PUBLIC_ADS_ENABLED = "";
    expect(adsEnabled()).toBe(false);
  });

  test("stays off for values other than true", () => {
    for (const value of ["false", "0", "1", "TRUE", "yes", "on"]) {
      process.env.NEXT_PUBLIC_ADS_ENABLED = value;
      expect(adsEnabled()).toBe(false);
    }
  });

  test("turns on only for true", () => {
    process.env.NEXT_PUBLIC_ADS_ENABLED = "true";
    expect(adsEnabled()).toBe(true);
  });
});
