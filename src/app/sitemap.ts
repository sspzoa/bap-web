import type { MetadataRoute } from "next";
import { getCatalog } from "@/shared/lib/catalog";
import { siteUrl } from "@/shared/lib/sitePath";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  if (!catalog.length) throw new Error("Cannot publish a sitemap without the cafeteria catalog");
  return [{ url: siteUrl() }, ...catalog.map((site) => ({ url: siteUrl(site) }))];
}
