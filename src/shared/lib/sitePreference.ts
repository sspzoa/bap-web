export const SITE_PREFERENCE_COOKIE = "bap-site-id";
export const SITE_QUERY_PARAM = "site";
export const HOME_QUERY_PARAM = "home";
export const HOME_HREF = `/?${HOME_QUERY_PARAM}=1`;
export const SITE_PREFERENCE_MAX_AGE = 60 * 60 * 24 * 365;

/** 2026-08-25 select-first routing used a shared registrable domain. */
export const LEGACY_SITE_PREFERENCE_COOKIE_DOMAINS = [".xn--rh3b.net"] as const;

export function legacySitePreferenceCookieDomains(hostname: string): readonly string[] {
  if (
    hostname === "xn--rh3b.net" ||
    hostname.endsWith(".xn--rh3b.net") ||
    hostname.endsWith(".밥.net") ||
    hostname === "밥.net"
  ) {
    return LEGACY_SITE_PREFERENCE_COOKIE_DOMAINS;
  }
  return [];
}

// IDs travel in a cookie, one HTTP header and one URL path segment.
export function isSiteId(value: string): boolean {
  return /^[a-zA-Z0-9_-]+$/.test(value);
}

export function readSitePreference(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed && isSiteId(trimmed) ? trimmed : null;
}

export function isDocsPath(pathname: string): boolean {
  return pathname === "/docs" || pathname.startsWith("/docs/");
}

// ResponseCookies indexes by name, so setting both scopes there drops one of them.
// Expire the old domain first, then replace (or clear) the host-only preference.
export function sitePreferenceCookies(hostname: string, secure: boolean, siteId: string | null): string[] {
  const attributes = `Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
  const expired = `${SITE_PREFERENCE_COOKIE}=; Max-Age=0; ${attributes}`;
  const legacy = legacySitePreferenceCookieDomains(hostname).map((domain) => `${expired}; Domain=${domain}`);
  const current = siteId
    ? `${SITE_PREFERENCE_COOKIE}=${encodeURIComponent(siteId)}; Max-Age=${SITE_PREFERENCE_MAX_AGE}; ${attributes}`
    : expired;
  return [...legacy, current];
}

export function clearSitePreferenceCookie(): void {
  const { hostname, protocol } = window.location;
  for (const cookie of sitePreferenceCookies(hostname, protocol === "https:", null)) {
    document.cookie = cookie;
  }
}

export function sitePreferenceHref(siteId: string): string {
  return `/?${SITE_QUERY_PARAM}=${encodeURIComponent(siteId)}`;
}
