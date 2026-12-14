import { afterEach, describe, expect, test } from "bun:test";
import {
  allowPartnerAdEvent,
  partnerAdEventBody,
  partnerAdEventUrl,
  recordPartnerAdEvent,
  resetPartnerAdEventGate,
} from "@/shared/lib/partnerAdTracking";

const ORIGINAL_ADS = process.env.NEXT_PUBLIC_ADS_ENABLED;

afterEach(() => {
  if (ORIGINAL_ADS === undefined) {
    delete process.env.NEXT_PUBLIC_ADS_ENABLED;
    return;
  }
  process.env.NEXT_PUBLIC_ADS_ENABLED = ORIGINAL_ADS;
});

describe("partner ad events", () => {
  test("posts only the institution, slot, and event type", () => {
    expect(partnerAdEventUrl()).toMatch(/\/c\/hit$/);
    expect(JSON.parse(partnerAdEventBody({ siteId: "kdmhs", slot: "mobile-breakfast", type: "impression" }))).toEqual({
      siteId: "kdmhs",
      slot: "mobile-breakfast",
      type: "impression",
    });
  });

  test("counts an impression once and ignores a click repeat inside one second", () => {
    resetPartnerAdEventGate();
    const impression = { siteId: "kdmhs", slot: "pc", type: "impression" as const };
    const click = { siteId: "kdmhs", slot: "mobile-lunch", type: "click" as const };

    expect(allowPartnerAdEvent(impression, 1_000)).toBe(true);
    expect(allowPartnerAdEvent(impression, 5_000)).toBe(false);
    expect(allowPartnerAdEvent(click, 1_000)).toBe(true);
    expect(allowPartnerAdEvent(click, 1_500)).toBe(false);
    expect(allowPartnerAdEvent(click, 2_000)).toBe(true);
  });

  test("sends no beacon or fetch when ads are off", () => {
    delete process.env.NEXT_PUBLIC_ADS_ENABLED;
    resetPartnerAdEventGate();
    let calls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (() => {
      calls += 1;
      return Promise.resolve(new Response());
    }) as typeof fetch;
    const beacon = globalThis.navigator?.sendBeacon?.bind(globalThis.navigator);
    if (globalThis.navigator) {
      globalThis.navigator.sendBeacon = () => {
        calls += 1;
        return true;
      };
    }

    try {
      recordPartnerAdEvent({ siteId: "kdmhs", slot: "pc", type: "impression" });
      expect(calls).toBe(0);
    } finally {
      globalThis.fetch = originalFetch;
      if (globalThis.navigator && beacon) {
        globalThis.navigator.sendBeacon = beacon;
      }
    }
  });
});
