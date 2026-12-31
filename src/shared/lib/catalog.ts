import { cache } from "react";
import { API_BASE_URL } from "@/shared/lib/apiBase";
import { type SitePresentation, siteSchema } from "@/shared/types/index";

export function parseCatalog(body: unknown): SitePresentation[] {
  if (!body || typeof body !== "object" || !("providers" in body) || !Array.isArray(body.providers)) return [];
  const sites = new Map<string, SitePresentation>();
  for (const provider of body.providers) {
    const result = siteSchema.safeParse(provider);
    if (result.success && !sites.has(result.data.id)) sites.set(result.data.id, result.data);
  }
  return [...sites.values()];
}

export const getCatalog = cache(async (): Promise<SitePresentation[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/`, { next: { revalidate: 60 } });
    return response.ok ? parseCatalog(await response.json()) : [];
  } catch {
    return [];
  }
});

export function findSite(catalog: SitePresentation[], siteId: string | null | undefined): SitePresentation | null {
  return catalog.find((site) => site.id === siteId) ?? null;
}
