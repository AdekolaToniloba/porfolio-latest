'use client';

import { useEffect } from 'react';
import { $$ } from '@/lib/dom';
import { discover } from '@/lib/hunt/hunt';
import { still } from '@/lib/motion/motion';

/** The land of cherry blossom. */
function blossom() {
  for (let i = 0; i < 34; i++) {
    const petal = document.createElement('i');
    petal.className = 'petal';
    petal.setAttribute('aria-hidden', 'true');
    document.body.append(petal);
    const x = Math.random() * innerWidth;
    const drift = (Math.random() - 0.3) * 320;
    const size = 0.6 + Math.random();
    petal
      .animate(
        [
          { transform: `translate(${x}px,0) rotate(0) scale(${size})` },
          {
            transform: `translate(${x + drift}px,${innerHeight * 0.5}px) rotate(${200 * size}deg) scale(${size})`,
            offset: 0.5,
          },
          {
            transform: `translate(${x + drift * 0.4}px,${innerHeight + 60}px) rotate(${460 * size}deg) scale(${size})`,
          },
        ],
        {
          duration: 3800 + Math.random() * 3200,
          delay: Math.random() * 1300,
          easing: 'linear',
          fill: 'backwards',
        },
      )
      .finished.then(() => petal.remove());
  }
}

const sweep = () => $$('.petal').forEach((petal) => petal.remove());

export function WanoButton() {
  useEffect(() => {
    const off = still.subscribe(sweep);
    return () => {
      off();
      sweep();
    };
  }, []);
  return (
    <button
      type="button"
      className="wano"
      id="wano"
      onClick={() => {
        void discover('wano');
        if (!still.get()) blossom();
      }}
    >
      Wano
    </button>
  );
}
