/** Partner banner box. Mobile meal cards use 320×100, the desktop leaderboard 728×90. */
export type AdSlotPlacement = "mobile" | "desktop";

/** Fixed frame for the partner creative. */
export function adSlotFrameClass(placement: AdSlotPlacement): string {
  if (placement === "mobile") {
    return "h-[100px] w-[320px]";
  }

  return "h-[90px] w-[728px]";
}

/** Where the desktop slot is shown. Wide means the three-card arrangement. */
export type DesktopAdSpan = "from-800" | "from-1200" | "from-800-until-1200";

/** Mobile slots hide at 800px. The desktop slot is hidden below that. */
export function adSlotVisibilityClass(placement: AdSlotPlacement, desktopSpan: DesktopAdSpan = "from-800"): string {
  if (placement === "mobile") {
    return "flex min-[800px]:hidden";
  }

  if (desktopSpan === "from-1200") {
    return "hidden min-[1200px]:flex";
  }

  if (desktopSpan === "from-800-until-1200") {
    return "hidden min-[800px]:flex min-[1200px]:hidden";
  }

  return "hidden min-[800px]:flex";
}

export interface MealTrioLayout {
  /** Wraps the three cards. `contents` keeps them plain flex items of the scroller. */
  wrapperClass: string;
  /** Breakfast spans the card row and the ad row. */
  spanFirstCard: boolean;
  /** Bottom leaderboard under the scroller. */
  bottomAdSpan: DesktopAdSpan;
  /** From 1200px the cards sit in the grid and the scroller stops scrolling. */
  wideGrid: boolean;
}

const TRIO_GRID_CLASS =
  "contents min-[1200px]:grid min-[1200px]:h-full min-[1200px]:min-h-0 min-[1200px]:w-full min-[1200px]:flex-1 min-[1200px]:grid-cols-3 min-[1200px]:grid-rows-[minmax(0,1fr)_auto] min-[1200px]:gap-4";

/**
 * Three meal cards. With a desktop ad, from 1200px the ad sits under lunch and dinner and
 * breakfast spans both rows. Without one, the cards stay a single row and fill the height.
 */
export function mealTrioLayout(hasDesktopAd: boolean): MealTrioLayout {
  if (hasDesktopAd) {
    return { wrapperClass: TRIO_GRID_CLASS, spanFirstCard: true, bottomAdSpan: "from-800-until-1200", wideGrid: true };
  }

  return { wrapperClass: "contents", spanFirstCard: false, bottomAdSpan: "from-800", wideGrid: false };
}
