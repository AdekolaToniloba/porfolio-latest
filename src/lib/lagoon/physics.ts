export interface Pose {
  bx: number;
  w: number;
  h: number;
  y0: number;
  y1: number;
  ang: number;
}

export const BOAT_RATIO = 190 / 330;

/**
 * Buoyancy from two samples, each 30% of the hull from its centre. The average is the waterline
 * and the slope is the pitch. Keeping 80% of the slope stops the conductor nodding at every ripple.
 */
export function float(height: (x: number) => number, bx: number, w: number, kick = 0): Pose {
  const y0 = height(bx - w * 0.3);
  const y1 = height(bx + w * 0.3);
  return { bx, w, h: w * BOAT_RATIO, y0, y1, ang: Math.atan2(y1 - y0, w * 0.6) * 0.8 + kick * 0.0006 };
}

/** One step of the horn's damped hop. */
export function hopStep(hop: number, velocity: number, dt: number): [hop: number, velocity: number] {
  const v = velocity + (-hop * 90 - velocity * 9) * dt;
  return [hop + v * dt, v];
}

/** Covers the same distance per second at 60 Hz and 120 Hz. */
export const approach = (from: number, to: number, rate: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-dt * rate));

export const boatWidth = (width: number, height: number, scale = 1) =>
  Math.min(Math.max(170, Math.min(330, width * 0.235)) * scale, height * 0.405, width * 0.56);
