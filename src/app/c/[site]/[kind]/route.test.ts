import { afterEach, describe, expect, test } from "bun:test";
import { GET } from "@/app/c/[site]/[kind]/route";

const ORIGINAL = process.env.NEXT_PUBLIC_ADS_ENABLED;

afterEach(() => {
  if (ORIGINAL === undefined) {
    delete process.env.NEXT_PUBLIC_ADS_ENABLED;
    return;
  }
  process.env.NEXT_PUBLIC_ADS_ENABLED = ORIGINAL;
});

function creativeRequest(site: string, kind: string) {
  return GET(new Request(`http://localhost/c/${site}/${kind}`), {
    params: Promise.resolve({ site, kind }),
  });
}

describe("creative image route", () => {
  test("returns 404 while ads are off, including a known 디미고 creative", async () => {
    delete process.env.NEXT_PUBLIC_ADS_ENABLED;
    const response = await creativeRequest("kdmhs", "narrow");
    expect(response.status).toBe(404);
  });

  test("still 404s an unknown creative when ads are on", async () => {
    process.env.NEXT_PUBLIC_ADS_ENABLED = "true";
    const response = await creativeRequest("dgu", "narrow");
    expect(response.status).toBe(404);
  });
});
