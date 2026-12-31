"use client";

import { useEffect, useId } from "react";
import Glass from "@/shared/components/common/glass";
import { MealBackgroundLayer } from "@/shared/components/mealBackgroundLayer";
import { SiteMenuList } from "@/shared/components/siteMenuList";
import { useMealPreviews } from "@/shared/hooks/useMealPreviews";
import { API_BASE_URL } from "@/shared/lib/apiBase";
import { type Campus, eveningArt, groupByCampus } from "@/shared/lib/campus";
import { HOME_QUERY_PARAM } from "@/shared/lib/sitePreference";
import type { MealPreview } from "@/shared/utils/mealSummary";
import { BRAND } from "@/sites/config";
import { useCatalog } from "@/sites/context";

const footerLinks = [
  { href: `${API_BASE_URL}/docs`, label: "API 문서" },
  { href: `${API_BASE_URL}/changelog`, label: "체인지로그" },
  { href: BRAND.github.web, label: "프론트 기여하기" },
  { href: BRAND.github.api, label: "백엔드 기여하기" },
] as const;

const maintainers = ["sspzoa", "vvcnyy"] as const;

const linkClassName = "underline underline-offset-2 duration-100 hover:opacity-80 active:opacity-70";

/** A window onto one campus, with its cafeterias listed below the scene. */
function CampusCard({ campus, previews }: { campus: Campus; previews: ReadonlyMap<string, MealPreview> }) {
  const titleId = useId();
  const art = eveningArt(campus.sites[0]);

  return (
    <section aria-labelledby={titleId}>
      <Glass className="flex h-full flex-col">
        <div className="relative min-h-[160px] flex-1 md:min-h-[250px]">
          {art && <MealBackgroundLayer src={art} alt="" position="50% 85%" />}
          <div className="relative px-5 py-4">
            <h2 id={titleId} className="font-bold text-[20px] leading-7 tracking-tight md:text-[24px] md:leading-8">
              {campus.name}
            </h2>
            {campus.sites.length > 1 && (
              <p className="font-medium text-[14px] opacity-80">식당 {campus.sites.length}곳</p>
            )}
          </div>
        </div>
        <SiteMenuList sites={campus.sites} previews={previews} className="p-2" />
      </Glass>
    </section>
  );
}

function CampusList() {
  const catalog = useCatalog();
  const previews = useMealPreviews(catalog);
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
      {groupByCampus(catalog).map((campus) => (
        <CampusCard key={campus.name} campus={campus} previews={previews} />
      ))}
    </div>
  );
}

export function SiteSelectView() {
  const catalog = useCatalog();

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has(HOME_QUERY_PARAM)) {
      window.history.replaceState(null, "", "/");
    }
  }, []);

  return (
    <main className="relative flex min-h-svh flex-col overflow-x-hidden px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 md:p-8">
      <MealBackgroundLayer src="/img/home.svg" alt="" position="50% 0%" className="fixed inset-0 h-full w-full" />

      <div className="z-10 m-auto flex w-full max-w-[480px] flex-col gap-5 md:max-w-[1040px] md:gap-7">
        <header className="px-1">
          <h1 className="font-bold text-[40px] leading-tight tracking-tight md:text-[48px]">{BRAND.title}</h1>
          <p className="text-[16px] opacity-75 md:text-[18px]">오늘 메뉴를 한곳에서 확인하세요</p>
        </header>

        {catalog.length === 0 ? (
          <div role="status" className="flex flex-col items-center gap-3 py-16 text-center">
            <p>식당 목록을 불러오지 못했어요.</p>
            <button type="button" className={linkClassName} onClick={() => window.location.reload()}>
              다시 시도
            </button>
          </div>
        ) : (
          <CampusList />
        )}

        <footer className="flex flex-col gap-1 px-1 text-[13px] opacity-65 md:flex-row md:justify-between">
          <nav aria-label="사이트 링크" className="flex flex-wrap gap-x-4 gap-y-1">
            {footerLinks.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={linkClassName}>
                {link.label}
              </a>
            ))}
          </nav>
          <p>
            <span className="tabular-nums">v{BRAND.version}</span> · maintained by{" "}
            {maintainers.map((name, index) => (
              <span key={name}>
                {index > 0 && ", "}
                <a
                  href={`https://github.com/${name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClassName}>
                  {name}
                </a>
              </span>
            ))}
          </p>
        </footer>
      </div>
    </main>
  );
}
