'use client';

import { useEffect, useRef } from 'react';
import { inspectRoof, soundHorn } from '@/lib/hunt/hunt';
import type { HuntId } from '@/lib/hunt/progress';
import { still } from '@/lib/motion/motion';
import { splitTheBay, useHeroSecrets } from './hero-secrets';

export const ROOF: Array<{ id: HuntId; label: string }> = [
  { id: 'case', label: 'Read the blue suitcase' },
  { id: 'hat', label: 'Inspect the pink hat' },
  { id: 'horns', label: 'Inspect the horned helmet' },
  { id: 'band', label: 'Check the conductor’s wrist' },
];

/** Real buttons over the painted boat. The engine moves the group with the hull. */
export function RoofControls() {
  const { cracked } = useHeroSecrets();
  const shout = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function honk() {
    soundHorn();
    const lettering = shout.current;
    if (lettering) {
      // Written on use, so its font never competes with the first paint.
      lettering.textContent = 'Pám!';
      if (still.get()) {
        lettering.classList.add('on');
        clearTimeout(timer.current);
        timer.current = setTimeout(() => lettering.classList.remove('on'), 750);
      } else
        lettering.animate(
          [
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, offset: 0.22 },
            { opacity: 1, offset: 0.7 },
            { opacity: 0, transform: 'translateY(-12px)' },
          ],
          { duration: 600 },
        );
    }
    splitTheBay();
  }

  useEffect(() => {
    if (shout.current) shout.current.textContent = cracked ? '…?' : '';
  }, [cracked]);

  return (
    <div className="busctl" id="busctl">
      {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props -- aria-description is global in ARIA 1.3 */}
      <button
        type="button"
        className="horn"
        id="horn"
        aria-label="Honk the floating danfo’s horn. Steer with left and right arrows."
        aria-description={cracked ? 'There is a crack in the bay. Sound the horn.' : undefined}
        onClick={honk}
      />
      {ROOF.map(({ id, label }) => (
        <button
          type="button"
          key={id}
          data-spot={id}
          aria-label={label}
          onClick={() => void inspectRoof(id)}
        />
      ))}
      <span className="sound" aria-hidden="true" ref={shout} />
    </div>
  );
}
