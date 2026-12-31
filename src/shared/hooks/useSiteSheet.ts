import {
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const DISMISS_DISTANCE = 80;

/** Keep the native dialog in charge of focus and Escape, including when a phone rotates. */
export function useSiteSheet() {
  const sheet = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ id: number; startY: number } | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const close = useCallback(() => sheet.current?.close(), []);

  // Don't restore an open sheet when navigating back from another cafeteria.
  useEffect(() => {
    window.addEventListener("pagehide", close);
    return () => window.removeEventListener("pagehide", close);
  }, [close]);

  function open(event: MouseEvent<HTMLButtonElement>) {
    if (!sheet.current || sheet.current.open) return;
    // Safari doesn't always focus buttons activated by touch. Give the dialog a return target.
    event.currentTarget.focus({ preventScroll: true });
    sheet.current.showModal();
    setIsOpen(true);
  }

  function resetDrag() {
    drag.current = null;
    if (!sheet.current) return;
    sheet.current.style.transition = "";
    sheet.current.style.transform = "";
  }

  function onClose(event: SyntheticEvent<HTMLDialogElement>) {
    // A queued close event can arrive after the next showModal().
    if (event.currentTarget.open) return;
    resetDrag();
    setIsOpen(false);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (!sheet.current || drag.current || !event.isPrimary || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("a, button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, startY: event.clientY };
    sheet.current.style.transition = "none";
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!sheet.current || drag.current?.id !== event.pointerId) return;
    const distance = Math.max(0, event.clientY - drag.current.startY);
    sheet.current.style.transform = `translateY(${distance}px)`;
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    if (drag.current?.id !== event.pointerId) return;
    const distance = event.clientY - drag.current.startY;
    resetDrag();
    if (event.type === "pointerup" && distance > DISMISS_DISTANCE) close();
  }

  return {
    isOpen,
    open,
    close,
    dialogProps: { ref: sheet, onClose },
    dragProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onLostPointerCapture: endDrag,
    },
  };
}
