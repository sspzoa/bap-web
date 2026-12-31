import { permanentRedirect, redirect } from "next/navigation";
import { JsonLd, pageMetadata } from "@/app/seo";
import { SiteSelectView } from "@/shared/components/siteSelectView";
import { findSite, getCatalog } from "@/shared/lib/catalog";
import QueryProvider from "@/shared/lib/provider";
import { sitePath } from "@/shared/lib/sitePath";
import { HOME_QUERY_PARAM, readSitePreference, SITE_QUERY_PARAM } from "@/shared/lib/sitePreference";
import { SiteProvider } from "@/sites/context";
import { getCurrentSite } from "@/sites/server";

export async function generateMetadata() {
  const catalog = await getCatalog();
  return pageMetadata(
    undefined,
    catalog.flatMap((site) => site.googleSiteVerification ?? []),
  );
}

type Query = Record<string, string | string[] | undefined>;

function preserveQuery(path: string, query: Query) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (key === SITE_QUERY_PARAM || key === HOME_QUERY_PARAM || value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) params.append(key, item);
  }
  return params.size ? `${path}?${params}` : path;
}

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const [{ site, catalog }, query] = await Promise.all([getCurrentSite(), searchParams]);
  const legacy = query[SITE_QUERY_PARAM];
  if (legacy !== undefined && !(HOME_QUERY_PARAM in query)) {
    const selected = findSite(catalog, readSitePreference(Array.isArray(legacy) ? legacy[0] : legacy));
    if (selected) permanentRedirect(preserveQuery(sitePath(selected), query));
  } else if (site) {
    // Cookie preferences are temporary and must never become a permanent redirect for "/".
    redirect(preserveQuery(sitePath(site), query));
  }
  return (
    <SiteProvider site={null} catalog={catalog}>
      <JsonLd catalog={catalog} />
      <QueryProvider>
        <SiteSelectView />
      </QueryProvider>
    </SiteProvider>
  );
}
