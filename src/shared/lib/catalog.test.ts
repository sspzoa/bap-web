import { describe, expect, test } from "bun:test";
import { findSite, parseCatalog } from "@/shared/lib/catalog";

const slot = {
  id: "lunch",
  title: "점심",
  operatingHours: null,
  icon: "/a.svg",
  background: "/b.svg",
  activeUntilHour: 14,
};
const site = {
  id: "sample",
  name: "학식",
  schoolName: "학교",
  basePath: "/sample",
  description: "설명",
  keywords: [],
  features: { foodSearch: false },
  meals: [slot],
};

describe("catalog boundary", () => {
  test("keeps the first valid entry per id even when some providers are unusable", () => {
    const result = parseCatalog({
      providers: [
        null,
        {},
        { ...site, features: null },
        { ...site, meals: [] },
        { ...site, meals: [slot, slot] },
        { ...site, basePath: "/other" },
        { ...site, campus: "" },
        { ...site, campus: "  " },
        { ...site, meals: [{ ...slot, activeUntilHour: 26 }] },
        { ...site, extra: "ignored" },
        { ...site, name: "duplicate" },
      ],
    });
    expect(result).toEqual([site]);
    expect(findSite(result, site.id)).toEqual(site);
    expect(findSite(result, "missing")).toBeNull();
  });

  test("empty and invalid envelopes fall back to the picker", () => {
    for (const value of [null, {}, { providers: false }, { providers: [] }]) expect(parseCatalog(value)).toEqual([]);
  });
});

test("web addresses must be safe, distinct paths and can differ from the API provider prefix", () => {
  const nested = { ...site, campus: "학교 서울캠퍼스", webPath: "/campus/hall/1f", seoTitle: "학교 1층 학식" };
  const duplicate = { ...nested, id: "duplicate", basePath: "/duplicate" };
  const invalid = ["//other.example", "https://other.example", "/../docs", "/path?x=1", "/path#y", "/a//b", "/a/"];
  for (const webPath of invalid) expect(parseCatalog({ providers: [{ ...site, webPath }] })).toEqual([]);
  expect(parseCatalog({ providers: [nested, duplicate] })).toEqual([nested]);
});
