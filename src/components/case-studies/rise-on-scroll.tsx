'use client';

import { useEffect } from 'react';
import { $$ } from '@/lib/dom';
import { still } from '@/lib/motion/motion';
import { onSight } from './on-sight';

/** Sections below the fold rise into place once. Anything already on screen stays put. */
export function RiseOnScroll() {
  useEffect(() => {
    if (still.get()) return;
    const offs = $$('.case .paper h2, .quiz, .build, .duo > *, .facts')
      .filter((el) => el.getBoundingClientRect().top > innerHeight)
      .map((el) => {
        el.classList.add('rise');
        return onSight(el, () => el.classList.add('seen'), 0.12);
      });
    return () => offs.forEach((off) => off());
  }, []);
  return null;
}
