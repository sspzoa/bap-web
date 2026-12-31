import MealLayout from "@/shared/components/mealLayout";
import { SiteSelectView } from "@/shared/components/siteSelectView";
import { getMealDataServerSide } from "@/shared/lib/mealService";
import QueryProvider from "@/shared/lib/provider";
import { getMealTiming } from "@/shared/utils/mealTimingUtils";
import { getCurrentSite } from "@/sites/server";

export default async function Page() {
  const { site } = await getCurrentSite();
  if (!site) {
    return <SiteSelectView />;
  }

  const { date, slotIndex } = getMealTiming(site.meals);
  const result = await getMealDataServerSide(site.basePath, date);
  return (
    <QueryProvider key={site.id}>
      <MealLayout
        key={date}
        initial={{ siteId: site.id, date, result, fetchedAt: Date.now() }}
        initialSlotIndex={slotIndex}
      />
    </QueryProvider>
  );
}
