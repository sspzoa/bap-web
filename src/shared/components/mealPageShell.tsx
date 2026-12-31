import { type ReactNode, useCallback } from "react";
import LoadingSpinner from "@/shared/components/common/loadingSpinner";
import { MealAdBanner } from "@/shared/components/mealAdBanner";
import { MealBackgroundImages } from "@/shared/components/mealBackgroundImages";
import { MealDesktopBackground } from "@/shared/components/mealDesktopBackground";
import { MealNavigationBar } from "@/shared/components/mealNavigationBar";
import { SiteEdgePanel } from "@/shared/components/siteEdgePanel";
import { useMealCarousel } from "@/shared/hooks/useMealCarousel";
import type { DesktopAdSpan } from "@/shared/lib/adSlot";
import { useSite } from "@/sites/context";

interface MealPageShellProps {
  date: string;
  moveDay: (days: number) => void;
  resetToToday: () => number;
  slotIndex: number;
  isLoading: boolean;
  bottomAdSpan: DesktopAdSpan;
  wideTrio: boolean;
  children: ReactNode;
}

export function MealPageShell({
  date,
  moveDay,
  resetToToday,
  slotIndex,
  isLoading,
  bottomAdSpan,
  wideTrio,
  children,
}: MealPageShellProps) {
  const site = useSite();
  const { scrollContainerRef, backgroundRef, scrollToSlot } = useMealCarousel(site.meals.length, slotIndex);
  const handleToday = useCallback(() => {
    scrollToSlot(resetToToday());
  }, [scrollToSlot, resetToToday]);

  return (
    <div className="relative flex h-svh items-center justify-center overflow-hidden py-4 md:px-4 md:py-8">
      <MealBackgroundImages slots={site.meals} backgroundRef={backgroundRef} slotIndex={slotIndex} />
      <MealDesktopBackground />
      <SiteEdgePanel />

      <main className="relative z-10 flex h-full max-h-[900px] w-full max-w-[1500px] flex-col-reverse gap-4 md:flex-col md:px-4">
        <h1 className="sr-only">{site.name}</h1>
        <MealNavigationBar date={date} moveDay={moveDay} onResetToToday={handleToday} />

        {isLoading && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <LoadingSpinner />
          </div>
        )}

        <div
          ref={scrollContainerRef}
          className={`flex w-full flex-1 snap-x snap-mandatory flex-row gap-4 overflow-x-auto px-4 md:snap-none md:px-0 ${
            wideTrio ? "min-[1200px]:overflow-hidden" : ""
          }`}>
          {children}
        </div>
        <MealAdBanner placement="desktop" flush desktopSpan={bottomAdSpan} />
      </main>
    </div>
  );
}
