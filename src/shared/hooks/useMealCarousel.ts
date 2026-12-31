import { useCallback, useLayoutEffect, useRef } from "react";
import { slotPosition } from "@/shared/utils/mealCarousel";

export function useMealCarousel(count: number, slotIndex: number) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  const scrollToSlot = useCallback(
    (index: number) => {
      const container = scrollContainerRef.current;
      if (!container || count <= 1) return;
      container.scrollLeft = (index * (container.scrollWidth - container.clientWidth)) / (count - 1);
      backgroundRef.current?.style.setProperty("--meal-position", String(index));
    },
    [count],
  );

  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    const background = backgroundRef.current;
    if (!container || !background || count <= 1) return;

    const desktop = window.matchMedia("(min-width: 48rem)");
    const align = () => {
      if (!desktop.matches) scrollToSlot(slotIndex);
    };
    align();

    // Scroll changes only the background blend. Update one CSS variable per frame
    // without re-rendering the React tree or walking the meal cards.
    let frame: number | null = null;
    const onScroll = () => {
      if (frame !== null || desktop.matches) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        const range = container.scrollWidth - container.clientWidth;
        const position = slotPosition(container.scrollLeft, range, count);
        background.style.setProperty("--meal-position", String(position));
      });
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    desktop.addEventListener("change", align);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      container.removeEventListener("scroll", onScroll);
      desktop.removeEventListener("change", align);
    };
  }, [count, slotIndex, scrollToSlot]);

  return { scrollContainerRef, backgroundRef, scrollToSlot };
}
