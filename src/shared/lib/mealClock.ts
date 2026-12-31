/** Resync on page restore and tab focus. The caller returns the delay to its next meal boundary. */
export function watchMealClock(update: (now: Date) => number) {
  let timer: number;
  function sync() {
    window.clearTimeout(timer);
    if (!document.hidden) timer = window.setTimeout(sync, update(new Date()));
  }

  sync();
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pageshow", sync);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("pageshow", sync);
  };
}
