'use client';

import { openTrial } from '@/lib/hunt/hunt';
import { isDark } from '@/lib/lagoon/live';
import { askForDaylight } from './lagos-clock';

export function Flock() {
  return (
    <button
      type="button"
      className="flock"
      id="skybell"
      aria-label="Listen above the clouds"
      onClick={() => (isDark() ? askForDaylight() : openTrial('skybell'))}
    >
      {[0, 1, 2].map((bird) => (
        <svg key={bird} viewBox="-14 -10 28 20" aria-hidden="true">
          <path d="M-13-5Q-6-6 0 0Q6-7 13-5Q5-4 0 3Q-7-4-13-5" />
        </svg>
      ))}
    </button>
  );
}
