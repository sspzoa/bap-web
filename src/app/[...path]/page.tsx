import { notFound } from "next/navigation";
import { JsonLd, pageMetadata } from "@/app/seo";
import MealLayout from "@/shared/components/mealLayout";
import { getCatalog } from "@/shared/lib/catalog";
import { getMealDataServerSide } from "@/shared/lib/mealService";
import QueryProvider from "@/shared/lib/provider";
import { findSiteByPath } from "@/shared/lib/sitePath";
import { getMealTiming } from "@/shared/utils/mealTimingUtils";
import { SiteProvider } from "@/sites/context";

type Props = { params: Promise<{ path: string[] }> };

async function getPage({ params }: Props) {
  const [{ path }, catalog] = await Promise.all([params, getCatalog()]);
  // A temporary catalog failure is not evidence that a restaurant was removed.
  if (!catalog.length) throw new Error("식당 목록을 불러오지 못했어요.");
  const site = findSiteByPath(catalog, path);
  if (!site) notFound();
  return { site, catalog };
}

export async function generateMetadata(props: Props) {
  const { site } = await getPage(props);
  return pageMetadata(site);
}

export default async function CafeteriaPage(props: Props) {
  const { site, catalog } = await getPage(props);
  const { date, slotIndex } = getMealTiming(site.meals);
  const result = await getMealDataServerSide(site.basePath, date);
  return (
    <SiteProvider siteId={site.id} site={site} catalog={catalog}>
      <JsonLd site={site} catalog={catalog} />
      <QueryProvider key={site.id}>
        <MealLayout
          key={date}
          initial={{ siteId: site.id, date, result, fetchedAt: Date.now() }}
          initialSlotIndex={slotIndex}
        />
      </QueryProvider>
    </SiteProvider>
  );
}
