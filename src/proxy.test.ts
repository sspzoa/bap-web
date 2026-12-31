import { describe, expect, test } from "bun:test";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";
import { HOME_QUERY_PARAM, SITE_PREFERENCE_COOKIE, SITE_QUERY_PARAM } from "@/shared/lib/sitePreference";

function request(path: string, cookie?: string) {
  return new NextRequest(`http://localhost${path}`, {
    headers: cookie ? { cookie: `${SITE_PREFERENCE_COOKIE}=${cookie}` } : undefined,
  });
}

function setCookieHeaders(response: Response) {
  return response.headers.getSetCookie?.() ?? [];
}

describe("proxy", () => {
  test("legacy site links reach the catalog page before selecting or setting a cookie", () => {
    const response = proxy(request(`/?${SITE_QUERY_PARAM}=kdmhs`));

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(setCookieHeaders(response)).toHaveLength(0);
  });

  test("/?home=1 expires the preference cookie and ignores the leftover site", async () => {
    const response = proxy(request(`/?${HOME_QUERY_PARAM}=1`, "dgu"));

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-override-headers") ?? "").not.toContain("x-site-id");
    expect(setCookieHeaders(response).join("\n")).toMatch(new RegExp(`${SITE_PREFERENCE_COOKIE}=;`));
    expect(setCookieHeaders(response).join("\n")).toMatch(/Max-Age=0/i);
  });

  test("/?home=1 also expires legacy domain cookies on 밥.net hosts", async () => {
    const response = proxy(new NextRequest(`https://xn--rh3b.net/?${HOME_QUERY_PARAM}=1`));

    const cookies = setCookieHeaders(response).join("\n");
    expect(cookies).toMatch(/Domain=\.xn--rh3b\.net/i);
    expect(cookies).toMatch(/Max-Age=0/i);
  });

  test("prefers the latest cookie when duplicates exist", async () => {
    const response = proxy(
      new NextRequest("http://localhost/", {
        headers: { cookie: `${SITE_PREFERENCE_COOKIE}=dgu; ${SITE_PREFERENCE_COOKIE}=kdmhs` },
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-override-headers")).toContain("x-site-id");
  });

  test("lets creative images through instead of sending them home", () => {
    const response = proxy(request("/c/kdmhs/narrow"));

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  test("an explicit path wins over a saved site, even when the path is unknown", () => {
    for (const path of ["/example/cafe", "/example/hall/1f", "/unknown", "/ads.txt"]) {
      const response = proxy(request(path, "other"));
      expect(response.headers.get("location")).toBeNull();
      expect(response.headers.get("x-middleware-request-x-site-id")).toBeNull();
      expect(response.headers.get("x-middleware-request-x-pathname")).toBe(path);
    }
  });

  test("forwards the cookie as x-site-id on /", async () => {
    const response = proxy(request("/", "dgu"));

    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-override-headers")).toContain("x-site-id");
  });
});

test("docs still redirect to the API and the manifest retains the saved preference", () => {
  const docs = proxy(request("/docs", "other"));
  expect(new URL(docs.headers.get("location")!).pathname).toBe("/docs");
  const manifest = proxy(request("/manifest.webmanifest", "other"));
  expect(manifest.headers.get("x-middleware-request-x-site-id")).toBe("other");
});

test("ignores malformed site values before setting cookies or forwarding headers", () => {
  expect(setCookieHeaders(proxy(request("/?site=%2Fbad")))).toHaveLength(0);
  const response = proxy(
    new NextRequest("http://localhost/", {
      headers: { cookie: "bap-site-id=%ED%95%9C%EA%B8%80", "x-site-id": "other" },
    }),
  );
  expect(response.headers.get("x-middleware-request-x-site-id")).toBeNull();
});

test("does not redirect platform scripts or social images to HTML", () => {
  for (const path of [
    "/_vercel/insights/script.js",
    "/_vercel/speed-insights/script.js",
    "/apple-icon.png",
    "/og.png",
  ]) {
    expect(proxy(request(path)).status).toBe(200);
  }
});
