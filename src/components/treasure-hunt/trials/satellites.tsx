import { useState } from 'react';
import type { TrialProps } from '../trial-dialog';

const NAMES = ['Shaka', 'Lilith', 'Edison', 'Pythagoras', 'Atlas', 'York'];

export function Satellites({ say, win }: TrialProps) {
  const [lit, setLit] = useState([false, false, true, false, false, true]);
  return NAMES.map((name, i) => (
    <button
      type="button"
      key={name}
      aria-pressed={lit[i]}
      onClick={() => {
        const next = lit.map((on, n) => (n === i || n === (i + 1) % 6 ? !on : on));
        setLit(next);
        const online = next.filter(Boolean).length;
        if (online === 6) win('Punk Records updated. Six minds, one memory.');
        else say(`${online} of 6 online.`);
      }}
    >
      {name}
      <small>{lit[i] ? 'Online' : 'Offline'}</small>
    </button>
  ));
}
