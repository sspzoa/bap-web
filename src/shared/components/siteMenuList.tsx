import { Check, ChevronRight } from "lucide-react";
import { memo } from "react";
import { sitePath } from "@/shared/lib/sitePath";
import type { SitePresentation } from "@/shared/types/index";
import type { MealPreview } from "@/shared/utils/mealSummary";

interface SiteMenuLinkProps {
  site: SitePresentation;
  /** Set for the cafeteria already on screen. Choosing it dismisses the list instead of reloading. */
  onStay?: () => void;
  preview?: MealPreview;
}

/** A cafeteria and one line of what it serves now, so menus can be compared before choosing. */
const SiteMenuLink = memo(function SiteMenuLink({ site, onStay, preview }: SiteMenuLinkProps) {
  const isClosed = preview?.isServed === false;
  const Icon = onStay ? Check : ChevronRight;

  return (
    <a
      href={sitePath(site)}
      aria-current={onStay ? "page" : undefined}
      onClick={(event) => {
        if (!onStay) return;
        event.preventDefault();
        onStay();
      }}
      className={`flex items-center gap-3 rounded-[12px] px-3 py-2.5 transition duration-100 hover:bg-white/10 active:scale-[0.98] active:bg-white/15 ${
        onStay ? "bg-white/20" : ""
      }`}>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`truncate font-bold text-[17px] leading-6 tracking-tight ${isClosed ? "opacity-65" : ""}`}>
          {site.name}
        </span>
        {preview ? (
          <span className={`truncate text-[14px] leading-5 ${isClosed ? "opacity-65" : "opacity-85"}`}>
            <span className="mr-1.5 font-semibold">{preview.label}</span>
            {preview.text}
          </span>
        ) : (
          <span aria-hidden="true" className="flex h-5 items-center">
            <span className="h-3 w-3/5 animate-pulse rounded-full bg-white/20" />
          </span>
        )}
      </span>
      <Icon aria-hidden="true" size={20} strokeWidth={2.5} className={`shrink-0 ${onStay ? "" : "opacity-40"}`} />
    </a>
  );
});

interface SiteMenuListProps {
  sites: SitePresentation[];
  previews: ReadonlyMap<string, MealPreview>;
  current?: { id: string; close: () => void };
  className?: string;
}

export function SiteMenuList({ sites, previews, current, className = "" }: SiteMenuListProps) {
  return (
    <ul className={`flex flex-col gap-0.5 ${className}`}>
      {sites.map((site) => (
        <li key={site.id}>
          <SiteMenuLink
            site={site}
            preview={previews.get(site.id)}
            onStay={site.id === current?.id ? current.close : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
