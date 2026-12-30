import { useEffect, useRef, useState } from 'react';
import type { TrialProps } from '../trial-dialog';

/** Outermost pairs first, left before right. */
const ORDER = [0, 5, 1, 4, 2, 3];

export function Birdcage({ say, win }: TrialProps) {
  const [cut, setCut] = useState(0);
  const strings = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    // The string that had the focus has just been cut away.
    if (cut && cut < ORDER.length)
      strings.current.find((s) => s && !s.disabled)?.focus({ preventScroll: true });
  }, [cut]);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- vector */}
      <img src="/lagoon/img/danfo.svg" alt="" width="330" height="190" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <button
          type="button"
          key={i}
          ref={(node) => void (strings.current[i] = node)}
          disabled={ORDER.indexOf(i) < cut}
          aria-label={`Cut string ${i + 1}`}
          onClick={() => {
            if (i !== ORDER[cut]) {
              setCut(0);
              return say('The cage closed. Start at the far left.');
            }
            setCut(cut + 1);
            if (cut + 1 === ORDER.length) win('The route is open. Yaba, last stop!');
            else say(`${5 - cut} strings left.`);
          }}
        >
          {i + 1}
        </button>
      ))}
    </>
  );
}
