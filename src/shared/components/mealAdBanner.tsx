"use client";

import {
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AdInquiryLink } from "@/shared/components/adInquiryLink";
import { adSlotFrameClass, adSlotVisibilityClass, type DesktopAdSpan } from "@/shared/lib/adSlot";
import { adsEnabled } from "@/shared/lib/adsEnabled";
import { recordPartnerAdEvent } from "@/shared/lib/partnerAdTracking";
import { useOptionalSiteId } from "@/sites/context";
import {
  type BrokenPartnerAds,
  NO_BROKEN_PARTNER_ADS,
  type PartnerAdCreative,
  type PartnerAdPlacement,
  partnerAdSlot,
  resolvePartnerAd,
  showsPartnerAd,
  withPartnerUtm,
} from "@/sites/partnerAds";

interface MealAdsValue {
  creative: PartnerAdCreative | null;
  broken: BrokenPartnerAds;
  markBroken: (placement: PartnerAdPlacement) => void;
}

const MealAdsContext = createContext<MealAdsValue | null>(null);

/**
 * Shares the partner creative and failed images across one meal screen, so every slot
 * of a placement disappears together and the layout can drop the ad row.
 */
export function MealAdsProvider({ children }: { children: ReactNode }) {
  const siteId = useOptionalSiteId();
  const creative = useMemo(() => (adsEnabled() ? resolvePartnerAd(siteId) : null), [siteId]);
  const [broken, setBroken] = useState<BrokenPartnerAds>(NO_BROKEN_PARTNER_ADS);
  const markBroken = useCallback((placement: PartnerAdPlacement) => {
    setBroken((current) => (current[placement] ? current : { ...current, [placement]: true }));
  }, []);
  const value = useMemo(() => ({ creative, broken, markBroken }), [creative, broken, markBroken]);

  return <MealAdsContext.Provider value={value}>{children}</MealAdsContext.Provider>;
}

function useMealAds(): MealAdsValue {
  const value = useContext(MealAdsContext);
  if (!value) {
    throw new Error("MealAdBanner must be used within MealAdsProvider");
  }
  return value;
}

/** Whether a partner banner is drawn for this placement on the current meal screen. */
export function useShowsMealAd(placement: PartnerAdPlacement): boolean {
  const { creative, broken } = useMealAds();
  return showsPartnerAd(creative, broken, placement);
}

function useImpression(frameRef: RefObject<HTMLElement | null>, siteId: string, slot: string, ready: boolean) {
  useEffect(() => {
    const frame = frameRef.current;
    if (!ready || !frame || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5);
        if (!visible) {
          return;
        }

        observer.disconnect();
        recordPartnerAdEvent({ siteId, slot, type: "impression" });
      },
      { threshold: [0.5] },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, [frameRef, ready, siteId, slot]);
}

function PartnerBanner({
  creative,
  placement,
  slot,
  flush,
  desktopSpan,
  className,
  onBroken,
}: {
  creative: PartnerAdCreative;
  placement: PartnerAdPlacement;
  slot: string;
  flush: boolean;
  desktopSpan: DesktopAdSpan;
  className: string;
  onBroken: () => void;
}) {
  const frameRef = useRef<HTMLAnchorElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  const src = placement === "desktop" ? creative.pcSrc : creative.mobileSrc;
  const href = withPartnerUtm(creative.href, creative.siteId, slot);

  useEffect(() => {
    const image = imageRef.current;
    if (!image?.complete) {
      return;
    }

    if (image.naturalWidth > 0) {
      setReady(true);
      return;
    }

    onBroken();
  }, [src, onBroken]);

  useImpression(frameRef, creative.siteId, slot, ready);

  return (
    <aside
      aria-label={creative.alt}
      className={`${adSlotVisibilityClass(placement, desktopSpan)} w-full shrink-0 justify-center ${flush ? "px-0" : "px-4"} ${className}`}>
      <div className={`relative shrink-0 overflow-hidden rounded-[12px] ${adSlotFrameClass(placement)}`}>
        <a
          ref={frameRef}
          href={href}
          target="_blank"
          rel="noopener"
          referrerPolicy="origin"
          data-creative={slot}
          onClick={() => recordPartnerAdEvent({ siteId: creative.siteId, slot, type: "click" })}
          className="block h-full w-full">
          <img
            ref={imageRef}
            src={src}
            alt={creative.alt}
            draggable={false}
            decoding="async"
            className="h-full w-full object-cover"
            onLoad={() => setReady(true)}
            onError={onBroken}
          />
        </a>
        {ready && <AdInquiryLink />}
      </div>
    </aside>
  );
}

/**
 * Meal-screen partner ad. Renders nothing for a school without a partner creative,
 * or once the creative image fails, so no empty box or gap is left behind.
 * Home does not use this component.
 */
export function MealAdBanner({
  placement,
  mealId,
  flush = false,
  desktopSpan = "from-800",
  className = "",
}: {
  placement: PartnerAdPlacement;
  mealId?: string;
  flush?: boolean;
  desktopSpan?: DesktopAdSpan;
  className?: string;
}) {
  const { creative, broken, markBroken } = useMealAds();
  const slot = partnerAdSlot(placement, mealId);
  const onBroken = useCallback(() => markBroken(placement), [markBroken, placement]);

  if (!creative || !slot || !showsPartnerAd(creative, broken, placement)) {
    return null;
  }

  return (
    <PartnerBanner
      creative={creative}
      placement={placement}
      slot={slot}
      flush={flush}
      desktopSpan={desktopSpan}
      className={className}
      onBroken={onBroken}
    />
  );
}
