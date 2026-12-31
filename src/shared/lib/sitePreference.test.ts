import { describe, expect, test } from "bun:test";
import {
  legacySitePreferenceCookieDomains,
  SITE_PREFERENCE_COOKIE,
  sitePreferenceCookies,
} from "@/shared/lib/sitePreference";

describe("legacySitePreferenceCookieDomains", () => {
  test("includes the shared domain on 밥.net hosts", () => {
    expect(legacySitePreferenceCookieDomains("xn--rh3b.net")).toEqual([".xn--rh3b.net"]);
    expect(legacySitePreferenceCookieDomains("밥.net")).toEqual([".xn--rh3b.net"]);
  });

  test("skips localhost", () => {
    expect(legacySitePreferenceCookieDomains("localhost")).toEqual([]);
  });
});

describe("sitePreferenceCookies", () => {
  test("expires both scopes without making the cookie HTTP-only", () => {
    const cookies = sitePreferenceCookies("www.xn--rh3b.net", true, null);
    expect(cookies).toHaveLength(2);
    for (const cookie of cookies) {
      expect(cookie).toContain(`${SITE_PREFERENCE_COOKIE}=; Max-Age=0`);
      expect(cookie).toContain("Secure");
      expect(cookie).not.toContain("HttpOnly");
    }
    expect(cookies[0]).toContain("Domain=.xn--rh3b.net");
    expect(cookies[1]).not.toContain("Domain");
  });
});
