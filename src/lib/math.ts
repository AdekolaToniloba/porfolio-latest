export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smoothstep. */
export const ease = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
