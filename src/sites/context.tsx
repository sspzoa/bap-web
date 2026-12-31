"use client";

import { createContext, type ReactNode, useContext, useEffect, useMemo } from "react";
import { writeSitePreference } from "@/shared/lib/sitePreference";
import type { SitePresentation } from "@/shared/types/index";

interface SiteContextValue {
  site: SitePresentation | null;
  catalog: SitePresentation[];
}

const SiteContext = createContext<SiteContextValue>({
  site: null,
  catalog: [],
});

export function SiteProvider({ site, catalog, children }: SiteContextValue & { children: ReactNode }) {
  // A catalog outage must not forget a saved choice.
  useEffect(() => {
    if (site || catalog.length) writeSitePreference(site?.id ?? null);
  }, [site, catalog.length]);

  const value = useMemo(() => ({ site, catalog }), [site, catalog]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useOptionalSiteId(): string | null {
  return useContext(SiteContext).site?.id ?? null;
}

export function useSite(): SitePresentation {
  const { site } = useContext(SiteContext);
  if (!site) {
    throw new Error("useSite must be used within a resolved site");
  }
  return site;
}

export function useCatalog(): SitePresentation[] {
  return useContext(SiteContext).catalog;
}
