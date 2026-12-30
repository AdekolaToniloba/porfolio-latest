import { useRef, useState } from 'react';
import { still } from '@/lib/motion/motion';
import type { TrialProps } from '../trial-dialog';

const PIECES = ['Top left, logo', 'Top right, navigation', 'Bottom left, rider', 'Bottom right, desk'];

export function OperatingRoom({ say, win }: TrialProps) {
  const [slots, setSlots] = useState([3, 2, 1, 0]);
  const [first, setFirst] = useState<number | null>(null);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  function pick(i: number) {
    if (first === null) return setFirst(i);
    setFirst(null);
    if (first === i) return;
    const next = [...slots];
    [next[first], next[i]] = [next[i], next[first]];
    setSlots(next);
    const a = buttons.current[first];
    const b = buttons.current[i];
    if (a && b && !still.get()) {
      const dx = a.offsetLeft - b.offsetLeft;
      const dy = a.offsetTop - b.offsetTop;
      for (const [button, sign] of [
        [a, -1],
        [b, 1],
      ] as const)
        button.animate(
          [{ transform: `translate(${dx * sign}px,${dy * sign}px)` }, { transform: 'translate(0,0)' }],
          { duration: 410, easing: 'cubic-bezier(.1,.7,.25,1)' },
        );
    }
    const placed = next.filter((piece, slot) => piece === slot).length;
    if (placed === 4) win('Shambles. The page is back in one piece.');
    else say(`${placed} of 4 pieces in place.`);
  }

  return slots.map((piece, i) => (
    <button
      type="button"
      key={i}
      ref={(node) => void (buttons.current[i] = node)}
      aria-label={`Slot ${i + 1}. ${PIECES[piece]}`}
      aria-pressed={i === first}
      style={{ backgroundPosition: `${piece % 2 ? '100%' : '0%'} ${piece > 1 ? '100%' : '0%'}` }}
      onClick={() => pick(i)}
    />
  ));
}
