import { useRef, type CSSProperties } from 'react';
import { useState } from 'react';
import { play } from '@/lib/audio/sound';
import { still } from '@/lib/motion/motion';
import type { TrialProps } from '../trial-dialog';

export function GoldenBell({ say, win }: TrialProps) {
  const [count, setCount] = useState(0);
  const bell = useRef<HTMLButtonElement>(null);
  return (
    <div className="bell-tower" style={{ '--fall': `${(count / 3) * 92}%` } as CSSProperties}>
      <button
        type="button"
        ref={bell}
        aria-label="Ring the golden bell"
        onClick={() => {
          const next = count + 1;
          setCount(next);
          if (!still.get())
            bell.current?.animate([{ rotate: '-14deg' }, { rotate: '13deg' }, { rotate: '0deg' }], {
              duration: 420,
            });
          if (next === 3) return win('The clouds part. The city of gold is real.');
          say(`${next} of 3 echoes`);
          void play('records');
        }}
      >
        <svg viewBox="0 0 120 130" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
          <g fill="#ffc52b" stroke="#261616" strokeWidth="4">
            <circle cx="60" cy="19" r="12" />
            <circle cx="60" cy="103" r="12" />
            <path d="M15 102Q28 81 28 52C29 15 91 15 92 52Q92 81 105 102Z" />
            <path d="M22 91H98M30 53H91M31 62H89M36 76l8-7 9 9 8-7 8 7 8-7 9 7" fill="none" />
          </g>
        </svg>
      </button>
    </div>
  );
}
