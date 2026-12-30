'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { onSight } from './on-sight';

/** 67 of 100 stripes fill as they come into view. */
export function Hundred() {
  const ref = useRef<HTMLDivElement>(null);
  const [go, setGo] = useState(false);
  useEffect(() => onSight(ref.current!, () => setGo(true)), []);
  return (
    <div
      className={go ? 'hundred go' : 'hundred'}
      id="hundred"
      role="img"
      aria-label="100 stripes, 67 of them filled"
      ref={ref}
    >
      {Array.from({ length: 100 }, (_, i) => (
        <i key={i} className={i < 67 ? 'f' : undefined} style={{ '--i': i } as CSSProperties} />
      ))}
    </div>
  );
}
