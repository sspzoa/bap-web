const seoulClock = new Intl.DateTimeFormat("en", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

export function getSeoulDateTime(now: Date) {
  const { year, month, day, hour } = Object.fromEntries(
    seoulClock.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return { date: `${year}-${month}-${day}`, hour: Number(hour) };
}

// API dates are calendar days. Use UTC throughout arithmetic and display so a
// browser's timezone and daylight-saving transitions cannot shift the day.
export function shiftMealDate(date: string, days: number) {
  const day = new Date(date);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

const dateLabel = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "UTC",
  month: "long",
  day: "numeric",
  weekday: "long",
});

export function formatMealDate(date: string) {
  return dateLabel.format(new Date(date));
}
