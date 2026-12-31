"use client";

import { LayoutGrid } from "lucide-react";
import { memo, useId, useRef, useState } from "react";
import Glass from "@/shared/components/common/glass";
import { sitePath } from "@/shared/lib/sitePath";
import { HOME_HREF } from "@/shared/lib/sitePreference";
import { useCatalog, useSiteId } from "@/sites/context";

const SWIPE_THRESHOLD = 40;

export const SiteEdgePanel = memo(function SiteEdgePanel() {
  const siteId = useSiteId();
  const catalog = useCatalog();
  const [isOpen, setIsOpen] = useState(false);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const touchStartX = useRef<number | null>(null);

  function setPanelOpen(open: boolean) {
    setIsOpen(open);
    // WebKit does not always focus the toggle when activated by touch.
    toggleButton.current?.focus({ preventScroll: true });
  }

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) {
      return;
    }

    const deltaX = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;

    if (deltaX <= -SWIPE_THRESHOLD) {
      setPanelOpen(true);
      return;
    }

    if (deltaX >= SWIPE_THRESHOLD) {
      setPanelOpen(false);
    }
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden md:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) setPanelOpen(false);
      }}>
      {isOpen && (
        <button
          type="button"
          className="pointer-events-auto absolute inset-0 bg-black/20"
          onClick={() => setPanelOpen(false)}
          aria-label="닫기"
        />
      )}

      <div
        className={`-translate-y-1/2 pointer-events-auto absolute top-1/2 right-0 flex items-stretch transition-transform duration-200 ${
          isOpen ? "translate-x-0" : "translate-x-[calc(100%-22px)]"
        }`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}>
        <button
          type="button"
          ref={toggleButton}
          aria-controls={panelId}
          onClick={() => setPanelOpen(!isOpen)}
          aria-label="학교 선택"
          aria-expanded={isOpen}
          className="flex h-[96px] w-[22px] items-center justify-center self-center rounded-l-[14px] border-2 border-white/10 border-r-0 bg-white/20 shadow-[0_0_10px_rgba(0,0,0,0.05)] backdrop-blur-[24px]">
          <LayoutGrid size={14} strokeWidth={2.5} />
        </button>

        <Glass
          id={panelId}
          inert={!isOpen}
          className="!rounded-r-none flex max-h-[calc(100svh-2rem)] w-[220px] flex-col gap-2 overscroll-y-contain border-r-0 p-3">
          <a
            href={HOME_HREF}
            className="rounded-[12px] px-3 py-3 text-left duration-100 active:scale-[0.98] active:opacity-70">
            <p className="font-bold text-[16px] tracking-tight">홈</p>
          </a>
          {catalog.map((site) => (
            <a
              key={site.id}
              aria-current={site.id === siteId ? "page" : undefined}
              href={sitePath(site)}
              onClick={
                site.id === siteId
                  ? (event) => {
                      event.preventDefault();
                      setPanelOpen(false);
                    }
                  : undefined
              }
              className={`rounded-[12px] px-3 py-3 text-left duration-100 active:scale-[0.98] active:opacity-70 ${
                site.id === siteId ? "bg-white/30" : ""
              }`}>
              <p className="font-bold text-[16px] tracking-tight">{site.name}</p>
            </a>
          ))}
        </Glass>
      </div>
    </div>
  );
});
