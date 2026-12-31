"use client";

import { createContext, type ReactNode, useContext, useEffect, useMemo } from "react";
import { writeSitePreference } from "@/shared/lib/sitePreference";
import type { SitePresentation } from "@/shared/types/index";

interface SiteContextValue {
  siteId: string | null;
  site: SitePresentation | null;
  catalog: SitePresentation[];
}

const SiteContext = createContext<SiteContextValue>({
  siteId: null,
  site: null,
  catalog: [],
});

export function SiteProvider({
  siteId,
  site,
  catalog,
  children,
}: {
  siteId: string | null;
  site: SitePresentation | null;
  catalog: SitePresentation[];
  children: ReactNode;
}) {
  // Remember only a real cafeteria. Direct links work even when cookies are disabled.
  useEffect(() => {
    if (site) writeSitePreference(site.id);
  }, [site]);

  const value = useMemo(() => ({ siteId, site, catalog }), [siteId, site, catalog]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useOptionalSiteId(): string | null {
  return useContext(SiteContext).siteId;
}

export function useSiteId(): string {
  const siteId = useOptionalSiteId();
  if (!siteId) {
    throw new Error("useSiteId must be used within a resolved site");
  }
  return siteId;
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
