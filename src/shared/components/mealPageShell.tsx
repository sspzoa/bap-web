import { type ReactNode, useCallback } from "react";
import LoadingSpinner from "@/shared/components/common/loadingSpinner";
import { MealAdBanner } from "@/shared/components/mealAdBanner";
import { MealBackgroundImages } from "@/shared/components/mealBackgroundImages";
import { MealDesktopBackground } from "@/shared/components/mealDesktopBackground";
import { MealNavigationBar } from "@/shared/components/mealNavigationBar";
import { SiteSwitcher } from "@/shared/components/siteSwitcher";
import { useMealCarousel } from "@/shared/hooks/useMealCarousel";
import type { DesktopAdSpan } from "@/shared/lib/adSlot";
import { eveningArt } from "@/shared/lib/campus";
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
  const desktopArt = eveningArt(site);
  const { scrollContainerRef, backgroundRef, scrollToSlot } = useMealCarousel(site.meals.length, slotIndex);
  const handleToday = useCallback(() => {
    scrollToSlot(resetToToday());
  }, [scrollToSlot, resetToToday]);

  return (
    <div className="relative flex h-svh items-center justify-center overflow-hidden pt-[max(0.5rem,env(safe-area-inset-top))] pb-4 md:px-4 md:py-8">
      <MealBackgroundImages slots={site.meals} backgroundRef={backgroundRef} slotIndex={slotIndex} />
      {desktopArt && <MealDesktopBackground src={desktopArt} />}

      <main className="relative z-10 flex h-full max-h-[900px] w-full max-w-[1500px] flex-col-reverse gap-4 md:flex-col md:px-4">
        <h1 className="sr-only">{site.name}</h1>
        {/* Phones stack from the bottom up, so the last item is the top of the screen. */}
        <SiteSwitcher className="-mb-2 order-last md:hidden" />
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
