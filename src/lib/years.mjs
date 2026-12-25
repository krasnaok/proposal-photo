// "Behind the camera since 2009: N years" (SPEC update 2 §2).
// The number grows every year on January 31 (not January 1), New York time.
// It is computed at build time so it is in the HTML (Google sees it); the site must be
// rebuilt at least daily for the number to change on January 31 (docs/launch-pages.md → TODO).
// Check: 2027-01-30 → 17, 2027-01-31 → 18.

export const CAMERA_SINCE = 2009;
export const PROPOSALS_SINCE = 2020;

/** Today's date in New York as { y, m, d }. */
export function nyDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

export function yearsBehindCamera(now = new Date()) {
  const { y, m, d } = nyDate(now);
  const beforeJan31 = m === 1 && d < 31;
  return y - CAMERA_SINCE - (beforeJan31 ? 1 : 0);
}
