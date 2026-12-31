"use client";

import { useMemo } from "react";
import { ImagePopup } from "@/shared/components/imagePopup";
import { MealAdBanner, MealAdsProvider, useShowsMealAd } from "@/shared/components/mealAdBanner";
import { MealPageShell } from "@/shared/components/mealPageShell";
import { MealSection } from "@/shared/components/mealSection";
import { useMealQuery } from "@/shared/hooks/useMealQuery";
import { useMealView } from "@/shared/hooks/useMealView";
import { mealTrioLayout } from "@/shared/lib/adSlot";
import type { InitialMeal } from "@/shared/lib/queryKeys";
import type { MealSlotMeta, PublicMeal } from "@/shared/types/index";
import { useSite } from "@/sites/context";

interface MealLayoutProps {
  initial: InitialMeal;
  initialSlotIndex: number;
}

function emptyMeal({ id, title, operatingHours }: MealSlotMeta): PublicMeal {
  return { id, title, operatingHours, kcal: null, image: null, groups: [] };
}

function MealLayoutContent({ initial, initialSlotIndex }: MealLayoutProps) {
  const site = useSite();
  const { date, slotIndex, moveDay, resetToToday, photo, openPhoto, closePhoto } = useMealView(site.meals, {
    date: initial.date,
    slotIndex: initialSlotIndex,
  });
  const { meals, isLoading, isError, errorMessage } = useMealQuery(date, initial);
  const cards = useMemo(() => {
    const byId = new Map(meals?.map((meal) => [meal.id, meal]));
    return site.meals.map((slot) => ({ slot, meal: byId.get(slot.id) ?? emptyMeal(slot) }));
  }, [site.meals, meals]);
  const hasDesktopAd = useShowsMealAd("desktop");
  const layout = mealTrioLayout(site.meals.length === 3 && hasDesktopAd);

  return (
    <>
      <MealPageShell
        date={date}
        moveDay={moveDay}
        resetToToday={resetToToday}
        slotIndex={slotIndex}
        isLoading={isLoading}
        bottomAdSpan={layout.bottomAdSpan}
        wideTrio={layout.wideGrid}>
        <div className={layout.wrapperClass}>
          {cards.map(({ slot, meal }, index) => (
            <MealSection
              key={slot.id}
              mealDate={date}
              onPhoto={openPhoto}
              meal={meal}
              icon={slot.icon}
              foodSearch={site.features.foodSearch}
              isLoading={isLoading}
              isError={isError}
              errorMessage={errorMessage}
              spanRows={layout.spanFirstCard && index === 0}
            />
          ))}
          {layout.wideGrid && (
            <MealAdBanner
              placement="desktop"
              flush
              desktopSpan="from-1200"
              className="min-[1200px]:col-span-2 min-[1200px]:col-start-2"
            />
          )}
        </div>
      </MealPageShell>
      {photo && <ImagePopup request={photo} onClose={closePhoto} />}
    </>
  );
}

export default function MealLayout(props: MealLayoutProps) {
  return (
    <MealAdsProvider>
      <MealLayoutContent {...props} />
    </MealAdsProvider>
  );
}
