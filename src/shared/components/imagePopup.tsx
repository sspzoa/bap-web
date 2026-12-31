import { X } from "lucide-react";
import Image from "next/image";
import { useId, useLayoutEffect, useRef } from "react";
import Glass from "@/shared/components/common/glass";
import { useFoodImageSearch } from "@/shared/hooks/useFoodImageSearch";
import type { PhotoRequest } from "@/shared/hooks/useMealView";
import { formatMealDate } from "@/shared/utils/dateUtils";

const mealLabels = new Map([
  ["breakfast", "조식"],
  ["lunch", "중식"],
  ["dinner", "석식"],
  ["아침", "조식"],
  ["점심", "중식"],
  ["저녁", "석식"],
]);

function mealLabel(value: string) {
  return mealLabels.get(value.toLowerCase()) ?? value;
}

interface PhotoDialogProps {
  title: string;
  image: string;
  date: string;
  searchMealType?: string;
  onClose: () => void;
  onImageError?: () => void;
}

function PhotoDialog({ title, image, date, searchMealType, onClose, onImageError }: PhotoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-lg bg-transparent p-0 text-white backdrop:bg-transparent backdrop:backdrop-blur-sm"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}>
      <Glass className="flex max-h-[80vh] flex-col gap-4 p-6">
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="font-bold text-white text-xl">
            {title}
          </h2>
          <button
            type="button"
            aria-label="사진 닫기"
            onClick={onClose}
            className="rounded-full p-1 text-white transition-colors hover:bg-white/20 hover:text-gray-300">
            <X size={24} />
          </button>
        </div>
        <Image
          src={image}
          alt={title}
          width={400}
          height={300}
          className="w-full shrink-0 rounded-lg object-cover"
          style={{ filter: "drop-shadow(0 0 12px rgba(0, 0, 0, 0.2))" }}
          onError={onImageError}
        />
        <p className={searchMealType ? "text-center font-bold text-lg text-white" : "sr-only"}>
          <time dateTime={date}>
            {date.slice(0, 4)}년 {formatMealDate(date)}
          </time>
          {searchMealType && (
            <>
              에<br />
              {mealLabel(searchMealType)}으로 나왔던 메뉴예요
            </>
          )}
        </p>
      </Glass>
    </dialog>
  );
}

function FoodImagePopup({ foodName, onClose }: { foodName: string; onClose: () => void }) {
  const { result, openExternal } = useFoodImageSearch(foodName, onClose);
  if (!result) return null;
  return (
    <PhotoDialog
      title={result.foodName}
      image={result.image}
      date={result.date}
      searchMealType={result.mealType}
      onClose={onClose}
      onImageError={openExternal}
    />
  );
}

export function ImagePopup({ request, onClose }: { request: PhotoRequest; onClose: () => void }) {
  if (request.kind === "search") {
    return <FoodImagePopup key={request.foodName} foodName={request.foodName} onClose={onClose} />;
  }
  return <PhotoDialog title={mealLabel(request.title)} image={request.image} date={request.date} onClose={onClose} />;
}
