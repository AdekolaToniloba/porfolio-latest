'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { clamp } from '@/lib/math';
import { still } from '@/lib/motion/motion';
import { onScrollFrame } from '@/lib/motion/scroll';

const RISE = ['--payday', '--rent', '--salary'];

/** PrimOO: three cards rise with the scroll on a desk, and swipe with native snapping on a phone. */
export function LoanGallery({ names, children }: { names: string[]; children: ReactNode }) {
  const deck = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = deck.current!;
    let box = el.getBoundingClientRect();
    let last = -1;
    const stop = onScrollFrame({
      measure() {
        box = el.getBoundingClientRect();
      },
      update() {
        if (!box.width) return;
        const rise = still.get()
          ? 1
          : clamp((innerHeight - box.top) / Math.min(innerHeight * 0.53, box.height || 1));
        if (rise === last) return;
        last = rise;
        RISE.forEach((name, i) => {
          const t = clamp((rise - i * 0.09) / 0.82);
          el.style.setProperty(name, `${14 * (1 - t) ** 3 - 4 * i * t}%`);
        });
      },
    });
    const nearest = () => {
      if (el.scrollWidth <= el.clientWidth) return;
      const middle = el.getBoundingClientRect().left + el.clientWidth / 2;
      const distances = [...el.children].map((card) => {
        const r = card.getBoundingClientRect();
        return Math.abs(r.left + r.width / 2 - middle);
      });
      setIndex(distances.indexOf(Math.min(...distances)));
    };
    el.addEventListener('scroll', nearest, { passive: true });
    const resized = new ResizeObserver(nearest);
    resized.observe(el);
    return () => {
      stop();
      el.removeEventListener('scroll', nearest);
      resized.disconnect();
    };
  }, []);

  function turn(step: number) {
    const el = deck.current!;
    const card = el.children[(index + step + names.length) % names.length] as HTMLElement;
    el.scrollBy({
      left:
        card.getBoundingClientRect().left -
        el.getBoundingClientRect().left +
        (card.offsetWidth - el.clientWidth) / 2,
      behavior: still.get() ? 'instant' : 'smooth',
    });
  }

  return (
    <div className="exhibit lending" role="group" aria-label="PrimOO loan products">
      <div className="deck-of-cards" id="loan-gallery" ref={deck}>
        {children}
      </div>
      <div className="flip">
        <button
          type="button"
          aria-label="Previous loan"
          aria-controls="loan-gallery"
          onClick={() => turn(-1)}
        >
          ←
        </button>
        <span aria-live="polite" aria-atomic="true">
          {names[index]} · {index + 1} / {names.length}
        </span>
        <button type="button" aria-label="Next loan" aria-controls="loan-gallery" onClick={() => turn(1)}>
          →
        </button>
      </div>
    </div>
  );
}
