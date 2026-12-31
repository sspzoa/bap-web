"use client";

import { ChevronDown, House, X } from "lucide-react";
import { memo, useId, useMemo } from "react";
import Glass from "@/shared/components/common/glass";
import { SiteMenuList } from "@/shared/components/siteMenuList";
import { useMealPreviews } from "@/shared/hooks/useMealPreviews";
import { useSiteSheet } from "@/shared/hooks/useSiteSheet";
import { groupByCampus } from "@/shared/lib/campus";
import { HOME_HREF } from "@/shared/lib/sitePreference";
import { useCatalog, useSite } from "@/sites/context";

/** Phone header: names the cafeteria on screen and opens the list of the others. */
export const SiteSwitcher = memo(function SiteSwitcher({ className = "" }: { className?: string }) {
  const site = useSite();
  const catalog = useCatalog();
  const titleId = useId();
  const sheetId = useId();
  const { isOpen, open, close, dialogProps, dragProps } = useSiteSheet();
  const previews = useMealPreviews(catalog, isOpen);
  const campuses = useMemo(() => groupByCampus(catalog, site.id), [catalog, site.id]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-controls={sheetId}
        aria-expanded={isOpen}
        aria-label={`식당 바꾸기, 현재 ${site.name}`}
        onClick={open}
        className={`flex h-11 max-w-full items-center gap-1 self-start px-5 font-bold text-[20px] tracking-tight duration-100 active:scale-95 active:opacity-50 ${className}`}>
        <span className="truncate">{site.name}</span>
        <ChevronDown aria-hidden="true" size={22} strokeWidth={2.75} className="shrink-0" />
      </button>

      {/* Outside the phone-only header: a phone turned sideways must not hide an open modal. */}
      <dialog
        {...dialogProps}
        id={sheetId}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="mx-0 mt-auto mb-0 w-full max-w-full translate-y-full bg-transparent p-0 text-white transition-[translate,transform,display,overlay] transition-discrete duration-300 ease-out backdrop:bg-black/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-300 open:translate-y-0 starting:open:translate-y-full open:backdrop:bg-black/40 starting:open:backdrop:bg-black/0 motion-reduce:transition-none motion-reduce:backdrop:transition-none">
        <Glass className="!rounded-b-none !bg-[#354268]/90 mx-auto flex max-h-[85svh] max-w-[600px] flex-col rounded-t-[24px] border-x-0 border-b-0">
          <header className="shrink-0 touch-none px-5 pt-2.5 pb-2" {...dragProps}>
            <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-white/40" />
            <div className="mt-2 flex items-center gap-2">
              <h2 id={titleId} className="mr-auto font-bold text-[20px] tracking-tight">
                식당 바꾸기
              </h2>
              <a
                href={HOME_HREF}
                className="flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 font-semibold text-[14px] duration-100 active:scale-95 active:opacity-50">
                <House aria-hidden="true" size={15} strokeWidth={2.5} />홈
              </a>
              <button
                type="button"
                aria-label="식당 목록 닫기"
                onClick={close}
                className="-mr-2 flex size-11 items-center justify-center rounded-full hover:bg-white/10 active:bg-white/20">
                <X aria-hidden="true" size={22} strokeWidth={2.5} />
              </button>
            </div>
          </header>

          <div className="min-h-0 overflow-y-auto overscroll-contain px-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {campuses.map((campus) => (
              <section key={campus.name} className="pt-3">
                <h3 className="px-3 pb-1 font-semibold text-[13px] opacity-60">{campus.name}</h3>
                <SiteMenuList sites={campus.sites} previews={previews} current={{ id: site.id, close }} />
              </section>
            ))}
          </div>
        </Glass>
      </dialog>
    </>
  );
});
