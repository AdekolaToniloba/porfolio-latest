import type { CSSProperties } from 'react';

/**
 * Lettering that fills its container without measuring it in the browser. Each entry is the width
 * axis and the advance width in ems, measured once from the shipped font at that axis.
 */
const LETTERING = {
  mail: { wdth: 70, ems: 9.717 },
  'gigsecure-title': { wdth: 78, ems: 4.64 },
  'aether-title': { wdth: 150, ems: 6.16 },
  'gigsecure-next': { wdth: 78, ems: 4.82 },
  'aether-next': { wdth: 150, ems: 6.28 },
  masthead: { wdth: 69, ems: 9.305890625 / 0.995 },
} as const;

export function fit(name: keyof typeof LETTERING): CSSProperties {
  const { wdth, ems } = LETTERING[name];
  return { '--fit': (100 / ems).toFixed(4), fontVariationSettings: `"wdth" ${wdth}` } as CSSProperties;
}
