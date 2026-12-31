import Image from "next/image";
import { memo } from "react";
import Glass from "@/shared/components/common/glass";
import { SiteSelectButton } from "@/shared/components/siteSelectButton";
import { formatMealDate } from "@/shared/utils/dateUtils";

interface MealNavigationBarProps {
  date: string;
  moveDay: (days: number) => void;
  onResetToToday: () => void;
}

export const MealNavigationBar = memo(function MealNavigationBar({
  date,
  moveDay,
  onResetToToday,
}: MealNavigationBarProps) {
  return (
    <div className="flex flex-row gap-4 px-4 md:px-0">
      <SiteSelectButton className="hidden md:order-1 md:block" />

      <Glass className="order-2 h-[54px] min-w-0 flex-1 duration-100 active:scale-95 active:opacity-50 md:order-2">
        <button
          type="button"
          className="h-full w-full cursor-pointer font-bold text-xl tracking-tight md:text-[22px]"
          onClick={onResetToToday}>
          <time dateTime={date}>{formatMealDate(date)}</time>
          <span className="sr-only">오늘 식단으로 돌아가기</span>
        </button>
      </Glass>

      <Glass className="order-1 h-[54px] w-[54px] shrink-0 duration-100 active:scale-95 active:opacity-50 md:order-3">
        <button
          type="button"
          className="flex h-full w-full cursor-pointer items-center justify-center"
          onClick={() => moveDay(-1)}>
          <Image src="/icon/arrow-left.svg" alt="이전 날" width={32} height={32} draggable={false} />
        </button>
      </Glass>

      <Glass className="order-3 h-[54px] w-[54px] shrink-0 duration-100 active:scale-95 active:opacity-50 md:order-4">
        <button
          type="button"
          className="flex h-full w-full cursor-pointer items-center justify-center"
          onClick={() => moveDay(1)}>
          <Image src="/icon/arrow-right.svg" alt="다음 날" width={32} height={32} draggable={false} />
        </button>
      </Glass>
    </div>
  );
});
