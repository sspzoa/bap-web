import Image from "next/image";
import { memo } from "react";
import Glass from "@/shared/components/common/glass";
import { MealAdBanner } from "@/shared/components/mealAdBanner";
import { MealSectionStatusMessage } from "@/shared/components/mealSectionStatusMessage";
import type { PhotoRequest } from "@/shared/hooks/useMealView";
import { resolveMealSectionMessage } from "@/shared/lib/mealErrors";
import type { PublicMeal, PublicMenuGroup } from "@/shared/types/index";

interface MealSectionProps {
  meal: PublicMeal;
  mealDate: string;
  icon: string;
  foodSearch: boolean;
  onPhoto: (request: PhotoRequest) => void;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  /** Breakfast spans the card row and the ad row on a wide three-card desktop with a partner ad. */
  spanRows: boolean;
}

function GroupBlock({ group, onPhoto }: { group: PublicMenuGroup; onPhoto?: MealSectionProps["onPhoto"] }) {
  return (
    <div className="flex w-full flex-col gap-2" data-id={group.id}>
      {(group.label || group.price) && (
        <div className="flex flex-row items-baseline gap-2">
          {group.label && <p className="break-words font-bold text-[15px] opacity-50">{group.label}</p>}
          {group.price && <p className="shrink-0 font-bold text-[15px] opacity-50">₩{group.price}</p>}
        </div>
      )}
      <ul className="flex flex-col gap-2">
        {group.items.map((item, index) => (
          <li key={`${item}-${index}`} className="flex flex-row gap-2 font-semibold text-[20px]">
            <span aria-hidden="true" className="shrink-0">
              -
            </span>
            {onPhoto && item ? (
              <button
                type="button"
                aria-haspopup="dialog"
                className="break-words text-left duration-100 active:scale-95 active:opacity-50"
                onClick={() => onPhoto({ kind: "search", foodName: item })}>
                {item}
              </button>
            ) : (
              <span className="break-words">{item}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export const MealSection = memo(function MealSection({
  meal,
  mealDate,
  icon,
  foodSearch,
  onPhoto,
  isLoading,
  isError,
  errorMessage,
  spanRows,
}: MealSectionProps) {
  const { image, title } = meal;
  const visibleGroups = meal.groups.filter((group) => group.items.length > 0);
  const statusMessage = resolveMealSectionMessage({
    isLoading,
    isError,
    errorMessage,
    isEmpty: visibleGroups.length === 0 && !image,
  });
  const headerMeta = meal.operatingHours ?? (meal.kcal && meal.kcal > 0 ? `${meal.kcal} kcal` : null);

  return (
    <Glass
      className={`flex min-h-0 w-full flex-shrink-0 snap-center snap-always flex-col gap-4 p-4 md:flex-1 ${
        spanRows ? "min-[1200px]:row-span-2" : ""
      }`}
      data-id={meal.id}>
      <div className="flex h-8 flex-row items-center gap-2">
        <Image
          src={icon}
          alt=""
          width={32}
          height={32}
          style={{ filter: "drop-shadow(0 0 12px rgba(0, 0, 0, 0.2))" }}
          draggable={false}
        />
        <h2 className="font-bold text-[32px] tracking-tight">{title}</h2>
        {headerMeta && <p className="ml-auto text-[16px] tracking-tight opacity-50">{headerMeta}</p>}
      </div>

      <MealAdBanner placement="mobile" mealId={meal.id} flush />

      {statusMessage && <MealSectionStatusMessage message={statusMessage} />}
      {!isLoading && !isError && image && (
        <div className="flex flex-row gap-2 font-semibold text-[20px]">
          <span aria-hidden="true">-</span>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onPhoto({ kind: "meal", title, image, date: mealDate })}
            className="text-left underline duration-100 active:scale-95 active:opacity-50">
            사진 보기
          </button>
        </div>
      )}
      {!isLoading && !isError && visibleGroups.length > 0 && (
        <div className="flex flex-col gap-4">
          {visibleGroups.map((group) => (
            <GroupBlock key={group.id} group={group} onPhoto={foodSearch ? onPhoto : undefined} />
          ))}
        </div>
      )}
    </Glass>
  );
});
