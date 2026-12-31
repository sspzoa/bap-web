import { type CSSProperties, memo, type RefObject } from "react";
import { MealBackgroundLayer } from "@/shared/components/mealBackgroundLayer";
import type { MealSlotMeta } from "@/shared/types/index";

interface MealBackgroundImagesProps {
  slots: MealSlotMeta[];
  slotIndex: number;
  backgroundRef: RefObject<HTMLDivElement | null>;
}

export const MealBackgroundImages = memo(function MealBackgroundImages({
  slots,
  slotIndex,
  backgroundRef,
}: MealBackgroundImagesProps) {
  return (
    <div
      ref={backgroundRef}
      style={{ "--meal-position": slotIndex } as CSSProperties}
      className="fixed inset-0 h-full w-full md:hidden">
      {slots.map((slot, index) => (
        <MealBackgroundLayer
          key={slot.id}
          src={slot.background}
          alt=""
          active={index === slotIndex}
          opacity={`max(0, min(1 + var(--meal-position) - ${index}, 1 - var(--meal-position) + ${index}))`}
          zIndex={index + 1}
        />
      ))}
    </div>
  );
});
