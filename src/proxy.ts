import { type NextRequest, NextResponse } from "next/server";
import { API_BASE_URL } from "@/shared/lib/apiBase";
import {
  HOME_QUERY_PARAM,
  isDocsPath,
  readSitePreference,
  SITE_PREFERENCE_COOKIE,
  sitePreferenceCookies,
} from "@/shared/lib/sitePreference";

function readPreferredSiteId(request: NextRequest): string | null {
  const cookies = request.cookies.getAll(SITE_PREFERENCE_COOKIE);
  return readSitePreference(cookies.at(-1)?.value);
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams, hostname, protocol } = request.nextUrl;
  if (isDocsPath(pathname)) return NextResponse.redirect(new URL("/docs", API_BASE_URL));

  // The page resolves explicit paths against the cached catalog. Never substitute a
  // preferred cafeteria for a direct link or trust a client-supplied site header.
  const reset = pathname === "/" && searchParams.has(HOME_QUERY_PARAM);
  const usePreference = !reset && (pathname === "/" || pathname === "/manifest.webmanifest");
  const siteId = usePreference ? readPreferredSiteId(request) : null;
  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname);
  if (siteId) headers.set("x-site-id", siteId);
  else headers.delete("x-site-id");

  const response = NextResponse.next({ request: { headers } });
  if (reset) {
    for (const cookie of sitePreferenceCookies(hostname, protocol === "https:", null)) {
      response.headers.append("set-cookie", cookie);
    }
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|icons|img|ads/|c/|robots.txt).*)"],
};
