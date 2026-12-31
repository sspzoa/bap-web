import type { SitePresentation } from "@/shared/types/index";
import { BRAND } from "@/sites/config";

type SiteRoute = Pick<SitePresentation, "webPath" | "basePath">;

/** Web addresses and the API's provider prefixes can evolve independently. */
export function sitePath(site: SiteRoute): string {
  return site.webPath ?? site.basePath;
}

export function siteUrl(site?: SiteRoute): string {
  return new URL(site ? sitePath(site) : "/", BRAND.url).href;
}

export function findSiteByPath(catalog: SitePresentation[], segments: string[]) {
  if (!segments.every((part) => /^[a-zA-Z0-9_-]+$/.test(part))) return null;
  const path = `/${segments.join("/")}`;
  return catalog.find((site) => sitePath(site) === path) ?? null;
}
