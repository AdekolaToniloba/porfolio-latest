/** The night palette holds from midnight until the first light at 05:00. */
export const clampHour = (h: number) => (h < 5 ? 23 : Math.min(23, h));

/** Decimal hour in Lagos. */
export function lagosHour(now: Date = new Date()): number {
  const [h, m] = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(now)
    .split(':');
  return (Number(h) % 24) + Number(m) / 60;
}

export const timeText = (h: number) =>
  [Math.floor(Math.round(h * 60) / 60) % 24, Math.round(h * 60) % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':');

export const HOUR_KEY = 'lagoon-hour';

/** `?h=18.5` or the hour chosen earlier in this tab. Null means live Lagos time. */
export function forcedHour(): number | null {
  let value = new URLSearchParams(location.search).get('h');
  if (!value)
    try {
      value = sessionStorage.getItem(HOUR_KEY);
    } catch {}
  return value && Number.isFinite(+value) ? +value : null;
}

/** Horizontal place of the sun along its arc, as a fraction of the hero width. */
export const orbX = (hour: number, wide: boolean) =>
  wide ? 0.595 + (0.305 * (hour - 5)) / 18 : 0.18 + (0.65 * (hour - 5)) / 18;

/** Also inlined by the pre-hydration script. Keep this function self-contained. */
export function skyLayout(hour: number, wide: boolean, heroHeight: number) {
  const progress = (hour - 5) / 18;
  const arc = Math.sin(progress * Math.PI);
  // A shallower arc clears the actions at noon and the two-line name at either end.
  const y = wide ? 0.3 - 0.101 * arc : 0.34 - (heroHeight < 760 ? 0.008 : 0.019) * arc;
  const left = progress > (wide ? 0.44 : 0.51);
  // In the middle of the arc the birds fit on the side opposite the drag hint.
  const flockRight = progress > 0.25 && progress < 0.75 ? left : !left;
  return { y, left, flockRight };
}
