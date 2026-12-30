import { mix } from '../math';

export const ROWS = 15;
/** The row the danfo floats on. Rows after it pass in front of the hull. */
export const BOAT_ROW = 10;

export interface Ripple {
  x: number;
  y: number;
  age: number;
  force: number;
}

/** Rows sit closer together at the horizon and farther apart in the foreground. */
export const rowBaselines = (height: number, horizon: number) => {
  const top = height * horizon;
  return Array.from({ length: ROWS }, (_, i) => top + (height - top) * Math.pow(i / ROWS, 1.55));
};

/**
 * Height of the water at `x` on row `i`: three sine waves with their own speeds and directions,
 * plus a travelling crest for every live ripple.
 */
export function waterY(
  x: number,
  i: number,
  t: number,
  width: number,
  rows: readonly number[],
  ripples: readonly Ripple[] = [],
  joy = 0,
) {
  const d = i / (ROWS - 1);
  const amp = mix(2, 17, Math.pow(d, 1.1)) * Math.min(1, 0.55 + width / 2600);
  const k = mix(0.022, 0.0052, d);
  let v =
    amp *
    (0.6 * Math.sin(x * k + t * 0.75 + i * 1.7) +
      0.32 * Math.sin(x * k * 1.9 - t * 0.55 + i * 2.9) +
      0.16 * Math.sin(x * k * 3.7 + t * 1.2 + i));
  for (const r of ripples) {
    const dx = x - r.x;
    const dy = (rows[i] - r.y) * 2.6;
    const q = (Math.sqrt(dx * dx + dy * dy) - r.age * 300) / 46;
    if (q > -3 && q < 3) v -= Math.exp(-q * q) * Math.exp(-r.age * 1.7) * 26 * r.force * mix(0.35, 1, d);
  }
  return rows[i] + v * (1 + joy * 0.55);
}

/** The ink edge between two project spreads. `t` runs from 0 to 1 across the page. */
export const tideEdge = (t: number, i: number) =>
  0.51 + 0.27 * Math.sin(t * 4 * Math.PI + i * 1.8) + 0.105 * Math.cos(t * 8 * Math.PI - i);
