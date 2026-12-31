import { type NextRequest, NextResponse } from "next/server";
import { API_BASE_URL } from "@/shared/lib/apiBase";
import {
  HOME_QUERY_PARAM,
  isDocsPath,
  readSitePreference,
  SITE_PREFERENCE_COOKIE,
  SITE_QUERY_PARAM,
  sitePreferenceCookies,
} from "@/shared/lib/sitePreference";

function readPreferredSiteId(request: NextRequest): string | null {
  const cookies = request.cookies.getAll(SITE_PREFERENCE_COOKIE);
  if (cookies.length === 0) {
    return null;
  }

  return readSitePreference(cookies[cookies.length - 1]?.value);
}

function isKnownPath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/apple-icon.png" ||
    pathname === "/og.png" ||
    pathname.startsWith("/_vercel/") ||
    isDocsPath(pathname) ||
    pathname === "/sitemap.xml" ||
    pathname === "/manifest.webmanifest" ||
    pathname.startsWith("/opengraph-image") ||
    pathname.startsWith("/twitter-image")
  );
}

function nextWithHeaders(request: NextRequest, siteId: string | null) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  if (siteId) {
    requestHeaders.set("x-site-id", siteId);
  } else {
    requestHeaders.delete("x-site-id");
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

function withPreference(response: NextResponse, request: NextRequest, siteId: string | null) {
  const { hostname, protocol } = request.nextUrl;
  for (const cookie of sitePreferenceCookies(hostname, protocol === "https:", siteId)) {
    response.headers.append("set-cookie", cookie);
  }
  return response;
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const siteFromQuery = readSitePreference(request.nextUrl.searchParams.get(SITE_QUERY_PARAM));
  const preferredSiteId = readPreferredSiteId(request);

  if (pathname.startsWith("/ads/") || pathname.startsWith("/c/")) {
    return nextWithHeaders(request, preferredSiteId);
  }

  if (!isKnownPath(pathname)) {
    const home = new URL("/", request.url);
    home.search = request.nextUrl.search;
    return NextResponse.redirect(home);
  }

  if (isDocsPath(pathname)) {
    return NextResponse.redirect(new URL("/docs", API_BASE_URL));
  }

  if (pathname === "/" && siteFromQuery) {
    const destination = request.nextUrl.clone();
    destination.searchParams.delete(SITE_QUERY_PARAM);
    return withPreference(NextResponse.redirect(destination), request, siteFromQuery);
  }

  if (pathname === "/" && request.nextUrl.searchParams.has(HOME_QUERY_PARAM)) {
    return withPreference(nextWithHeaders(request, null), request, null);
  }

  return nextWithHeaders(request, preferredSiteId);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|icons|img|ads/|c/|robots.txt).*)"],
};
