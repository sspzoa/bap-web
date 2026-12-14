/**
 * Every ad on the site. Off unless `NEXT_PUBLIC_ADS_ENABLED` is exactly `true`.
 * Unset, empty, and any other value keep ads off, so a deploy with no env change shows none.
 * `NEXT_PUBLIC_` so the meal UI and the creative image route share one build-time flag.
 */
export function adsEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ADS_ENABLED === "true";
}
