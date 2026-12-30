'use client';

import { useEffect, useRef } from 'react';
import { foldNotebook } from '@/lib/motion/notebook-fold';

const LINES = [148, 120, 148, 86, 148, 132, 60, 148, 104];

export function Flight() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => foldNotebook(section.current!), []);
  return (
    <section
      className="flight"
      id="flight"
      ref={section}
      aria-label="Illustration: forecast.ipynb becomes main.py"
    >
      <div className="flight-in">
        <span className="f-a">forecast.ipynb</span>
        <span className="f-b">main.py</span>
        <svg viewBox="-600 -260 1200 520" aria-hidden="true">
          <g className="pl">
            <polygon />
            <polygon />
            <polygon />
            <polygon />
            <g className="ruled">
              {LINES.map((length, i) => (
                <path key={i} d={`M-74 ${-100 + i * 25}h${length}`} />
              ))}
            </g>
            <path className="edge" d="M-100-130H100V130H-100Z" />
          </g>
        </svg>
      </div>
    </section>
  );
}
