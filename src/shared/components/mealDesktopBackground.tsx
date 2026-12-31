import { memo } from "react";
import { MealBackgroundLayer } from "@/shared/components/mealBackgroundLayer";

/**
 * Several meals share the desktop screen, so it keeps one scene instead of following the current meal.
 * Menus can land anywhere on it, including lit windows, so a light scrim keeps white text readable.
 */
export const MealDesktopBackground = memo(function MealDesktopBackground({ src }: { src: string }) {
  return (
    <div className="fixed inset-0 hidden h-full w-full md:block">
      <MealBackgroundLayer src={src} alt="" />
      <div className="absolute inset-0 bg-black/15" />
    </div>
  );
});
