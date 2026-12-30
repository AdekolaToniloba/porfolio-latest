import { useState } from 'react';
import type { TrialProps } from '../trial-dialog';

const FORKS = [
  { x: 50, y: 89, label: 'Root 1. Paths to 2 and 3' },
  { x: 35, y: 66, label: 'Fork 2. Paths to 4 and 5' },
  { x: 66, y: 67, label: 'Fork 3. Path to 6' },
  { x: 23, y: 40, label: 'Branch 4. Path to 7' },
  { x: 55, y: 39, label: 'Branch 5. Path to crown' },
  { x: 78, y: 40, label: 'Branch 6. Dead end' },
  { x: 38, y: 14, label: 'Branch 7. Dead end' },
  { x: 71, y: 14, label: 'Crown' },
];
const BRANCHES = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [3, 6],
  [4, 7],
];
const ROUTE = [0, 1, 4, 7];
const PROGRESS = ['Forks 2 or 3 lead up. Find the crown.', 'Follow 4 or 5.', 'The crown is in reach.'];

export function AdamTree({ say, win }: TrialProps) {
  const [grown, setGrown] = useState(0);
  return (
    <>
      <svg viewBox="0 0 100 100" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
        {BRANCHES.map(([from, to]) => (
          <path
            key={to}
            d={`M${FORKS[from].x} ${FORKS[from].y}L${FORKS[to].x} ${FORKS[to].y}`}
            stroke="currentColor"
            strokeWidth="2"
          />
        ))}
      </svg>
      {FORKS.map(({ x, y, label }, i) => (
        <button
          type="button"
          key={label}
          className={ROUTE.slice(0, grown).includes(i) ? 'on' : undefined}
          style={{ left: `${x}%`, top: `${y}%` }}
          aria-label={label}
          onClick={() => {
            if (i !== ROUTE[grown]) {
              if (i === ROUTE[grown - 1]) return;
              setGrown(0);
              return say('A dead branch. Back to the root.');
            }
            setGrown(grown + 1);
            if (grown === ROUTE.length - 1)
              win('The sun rises over the crown. Even giants look small from here.');
            else say(PROGRESS[grown]);
          }}
        >
          {i === 7 ? '♛' : i + 1}
        </button>
      ))}
    </>
  );
}
