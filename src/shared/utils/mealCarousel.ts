// Mobile cards occupy equal snap intervals, including the gaps between cards.
export function slotPosition(scrollLeft: number, range: number, count: number) {
  if (range <= 0 || count <= 1) return 0;
  return Math.max(0, Math.min(1, scrollLeft / range)) * (count - 1);
}
