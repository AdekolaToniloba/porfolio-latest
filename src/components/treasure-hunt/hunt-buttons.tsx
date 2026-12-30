'use client';

import type { ReactNode } from 'react';
import { MapIcon } from '@/components/ui/icons';
import { crossAbyss, openLog, openTrial, voyage, type TrialId } from '@/lib/hunt/hunt';
import { play } from '@/lib/audio/sound';
import { useStore } from '@/lib/store';

export function LogButton({ icon = false }: { icon?: boolean }) {
  const count = useStore(voyage, (v) => v.got.length);
  return (
    <button type="button" className="logbtn" aria-haspopup="dialog" onClick={openLog}>
      {icon && <MapIcon />} Road to Laftel <span hidden={!count}>{count ? `${count}/19` : ''}</span>
    </button>
  );
}

/** An ordinary looking control that happens to hide a puzzle. */
export function TrialButton({
  trial,
  className,
  label,
  children,
}: {
  trial: Exclude<TrialId, 'seal'>;
  className?: string;
  label?: string;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      id={trial}
      className={className}
      aria-label={label}
      onClick={() => openTrial(trial)}
    >
      {children}
    </button>
  );
}

export function AbyssSeal() {
  const unlocked = useStore(voyage, (v) => v.got.includes('seal'));
  return (
    <button
      type="button"
      className={unlocked ? 'sketch unlocked' : 'sketch'}
      id="seal"
      aria-haspopup="dialog"
      aria-label={
        unlocked
          ? 'Back to top via the Abyss Seal'
          : 'Back to top via the Abyss Seal. Draw the mark to unlock.'
      }
      onClick={() => {
        if (!unlocked) return openTrial('seal');
        void play('seal');
        crossAbyss({ replay: true });
      }}
    >
      <svg viewBox="0 0 60 60" aria-hidden="true">
        <circle cx="30" cy="30" r="26" />
        <circle cx="30" cy="30" r="22" strokeDasharray="1 5" />
        <path d="M30 10L42 46L11 24H49L18 46Z" />
      </svg>
      <span>Back to top ↑</span>
    </button>
  );
}
