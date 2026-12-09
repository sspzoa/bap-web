"use client";

import { format } from "date-fns/format";
import { ko } from "date-fns/locale/ko";
import { memo, useCallback, useMemo } from "react";
import { MealAdBanner, MealAdsProvider, useShowsMealAd } from "@/shared/components/mealAdBanner";
import { MealBackgroundImages } from "@/shared/components/mealBackgroundImages";
import { MealPageShell } from "@/shared/components/mealPageShell";
import { MealSection } from "@/shared/components/mealSection";
import { useMealData } from "@/shared/hooks/useMealData";
import { mealTrioLayout } from "@/shared/lib/adSlot";
import type { MealFetchResult, PublicDayMenu, PublicMeal } from "@/shared/types/index";
import { useSite } from "@/sites/context";

interface MealLayoutProps {
  initialData: MealFetchResult<PublicDayMenu> | null;
  initialFormattedDate: string;
  initialOpacities: Record<string, number>;
}

const MealLayoutContent = memo(function MealLayoutContent({
  initialData,
  initialFormattedDate,
  initialOpacities,
}: MealLayoutProps) {
  const site = useSite();
  const hasDesktopAd = useShowsMealAd("desktop");
  const {
    currentDate,
    meals,
    isLoading,
    isError,
    errorMessage,
    handlePrevDay,
    handleNextDay,
    resetToToday,
    setMealByTime,
    scrollContainerRef,
    opacities,
    handleScroll,
    dateInitialized,
    initialLoad,
  } = useMealData(initialData, initialFormattedDate);

  const showContent = useMemo(() => dateInitialized || !initialLoad, [dateInitialized, initialLoad]);
  const backgroundOpacities = initialLoad ? initialOpacities : opacities;
  const formattedCurrentDate = useMemo(
    () => (dateInitialized ? format(currentDate, "M월 d일 eeee", { locale: ko }) : ""),
    [dateInitialized, currentDate],
  );

  const displayMeals = useMemo<PublicMeal[]>(() => {
    const mealsById = new Map(meals.map((meal) => [meal.id, meal]));
    return site.meals.map((slot) => {
      const found = mealsById.get(slot.id);
      return (
        found ?? {
          id: slot.id,
          title: slot.title,
          operatingHours: slot.operatingHours,
          kcal: null,
          image: null,
          groups: [],
        }
      );
    });
  }, [meals, site.meals]);

  const handleResetToToday = useCallback(() => {
    resetToToday();
    setMealByTime();
  }, [resetToToday, setMealByTime]);

  const trio = displayMeals.length === 3;
  const trioLayout = mealTrioLayout(hasDesktopAd);
  const sections = displayMeals.map((meal, index) => {
    const slot = site.meals.find((item) => item.id === meal.id);
    return (
      <MealSection
        key={meal.id}
        meal={meal}
        icon={slot?.icon ?? "/icon/utensils.svg"}
        foodSearch={site.features.foodSearch}
        isLoading={isLoading}
        isError={isError}
        errorMessage={errorMessage}
        showContent={showContent}
        showMenuAd
        spanRows={trio && trioLayout.spanFirstCard && index === 0}
      />
    );
  });

  return (
    <MealPageShell
      background={<MealBackgroundImages slots={site.meals} opacities={backgroundOpacities} />}
      formattedCurrentDate={formattedCurrentDate}
      onPrevDay={handlePrevDay}
      onNextDay={handleNextDay}
      onResetToToday={handleResetToToday}
      isLoading={isLoading}
      initialLoad={initialLoad}
      scrollContainerRef={scrollContainerRef}
      onScroll={handleScroll}
      bottomAdSpan={trio ? trioLayout.bottomAdSpan : "from-800"}
      wideTrio={trio && trioLayout.wideGrid}>
      {trio ? (
        <div className={trioLayout.wrapperClass}>
          {sections[0]}
          {sections[1]}
          {sections[2]}
          {trioLayout.wideGrid && (
            <MealAdBanner
              placement="desktop"
              flush
              desktopSpan="from-1200"
              className="min-[1200px]:col-span-2 min-[1200px]:col-start-2"
            />
          )}
        </div>
      ) : (
        sections
      )}
    </MealPageShell>
  );
});

function MealLayout(props: MealLayoutProps) {
  return (
    <MealAdsProvider>
      <MealLayoutContent {...props} />
    </MealAdsProvider>
  );
}

export default MealLayout;
