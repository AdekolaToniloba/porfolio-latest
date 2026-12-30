'use client';

import { useEffect } from 'react';
import { $ } from '@/lib/dom';
import { discover, freshStart, stamp } from '@/lib/hunt/hunt';
import type { LagoonEngine } from '@/lib/lagoon/engine';
import { lagoon } from '@/lib/lagoon/live';
import { still } from '@/lib/motion/motion';
import { createStore, useStore } from '@/lib/store';

/** Things that only appear in the sky and the water when a visitor goes looking. */
interface Secrets {
  throne: boolean;
  eclipse: boolean;
  fault: 'none' | 'cracked' | 'split';
}

const secrets = createStore<Secrets>({ throne: false, eclipse: false, fault: 'none' });
const patch = (change: Partial<Secrets>) => secrets.set((s) => ({ ...s, ...change }));

export const useHeroSecrets = () => ({ cracked: useStore(secrets, (s) => s.fault === 'cracked') });

/** The horn at the far left edge breaks the bay in two. */
export function splitTheBay() {
  const engine = lagoon.get();
  if (!engine || secrets.get().fault !== 'cracked') return;
  if (!engine.atLeftEdge) {
    patch({ fault: 'none' });
    return;
  }
  patch({ fault: 'split' });
  if (!still.get())
    for (let i = 0; i < 5; i++) engine.sea.splash((i * innerWidth) / 4, engine.sea.rows[9], 2.1);
  void discover('quake');
  setTimeout(() => patch({ fault: 'none' }), 1600);
}

async function lightTheD({ hero, sea }: LagoonEngine) {
  void discover('dawn');
  const letter = $('.skyline .d', hero);
  if (!letter || still.get()) return;
  const box = letter.getBoundingClientRect();
  const x = box.left + box.width / 2;
  sea.splash(x, sea.rows[0], 1.6);
  sea.splash(x, sea.rows[3], 0.84);
  if (!letter.getAnimations().length)
    letter.animate(
      [
        { filter: 'none' },
        { filter: 'drop-shadow(0 0 18px #ffcc42)', color: '#ae2119', offset: 0.28 },
        { filter: 'none' },
      ],
      { duration: 1450 },
    );
  const burst = await stamp('dawn');
  if (!burst) return;
  const bounds = hero.getBoundingClientRect();
  burst.style.left = x + 'px';
  burst.style.top = box.top - bounds.top + box.height / 2 + 'px';
  hero.append(burst);
}

export function HeroSecrets() {
  const engine = useStore(lagoon);
  const { throne, eclipse, fault } = useStore(secrets);

  useEffect(() => {
    if (!engine) return;
    const reset = () => secrets.set(secrets.initial);
    const offs = [
      engine.events.dawn.on(() => void lightTheD(engine)),
      engine.events.midnight.on((last) => patch({ throne: last })),
      engine.events.fault.on(() => secrets.get().fault === 'none' && patch({ fault: 'cracked' })),
      freshStart.on(reset),
      reset,
    ];
    return () => offs.forEach((off) => off());
  }, [engine]);

  useEffect(() => {
    engine?.hero.classList.toggle('split-ready', fault === 'cracked');
  }, [engine, fault]);

  return (
    <>
      {throne && (
        <button
          type="button"
          className="throne"
          aria-label="Examine the empty throne"
          onClick={() => {
            patch({ eclipse: true });
            void discover('imu');
            setTimeout(() => patch({ eclipse: false }), 1950);
          }}
        >
          <svg viewBox="0 0 86 76" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
            <path
              fill="currentColor"
              d="M17 69v-6h6v-7h6V35l-5-8h9L29 3l12 13 4-15 5 16 12-14-7 25h9l-5 9v19h5v7h6v6Z"
            />
            <path fill="#111737" d="M34 39h20v9H34zM33 52h22v4H33z" />
          </svg>
        </button>
      )}
      {eclipse && (
        <div className="eclipse" aria-hidden="true">
          <svg viewBox="0 0 400 180">
            <path d="M5 100Q200 -53 395 100Q200 234 5 100" fill="#db2a23" />
            <circle cx="200" cy="94" r="61" fill="#160d17" />
            <circle cx="200" cy="94" r="44" fill="#e33427" />
            <circle cx="200" cy="94" r="24" />
          </svg>
        </div>
      )}
      {fault !== 'none' && (
        <div className={fault === 'split' ? 'fault split' : 'fault'} aria-hidden="true">
          <svg viewBox="0 0 420 160" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M0 92L90 90 130 72 173 77 202 64 217 75 311 66 350 47 423 44M129 72L85 12 48 10M172 77L201 107 264 128 273 155M311 66L335 3M217 75L249 26 272 18M201 107L186 139 160 152"
              stroke="#fff9d6"
              fill="none"
              strokeWidth="2"
            />
          </svg>
        </div>
      )}
    </>
  );
}
