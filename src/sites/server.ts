import { headers } from "next/headers";
import { cache } from "react";
import { findSite, getCatalog } from "@/shared/lib/catalog";

export async function getSiteId(): Promise<string | null> {
  return (await headers()).get("x-site-id");
}

export const getCurrentSite = cache(async () => {
  const [siteId, catalog] = await Promise.all([getSiteId(), getCatalog()]);
  return { site: findSite(catalog, siteId), catalog };
});
