'use client';

import { useEffect, useRef, useState } from 'react';
import { questions } from '@/data/assessment';
import { still } from '@/lib/motion/motion';
import { storage } from '@/lib/storage';

const ANSWER_KEY = 'lagoon-preview-client';
const [first] = questions;

/** GigSecure: close the form mid-answer, come back, and the answer is still there. */
export function RiderForm() {
  const [answer, setAnswer] = useState<string | null>(null);
  const [away, setAway] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const returning = useRef(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved answer only exists in the browser
  useEffect(() => setAnswer(storage.get(ANSWER_KEY)), []);
  useEffect(() => {
    if (away || !returning.current || still.get()) return;
    panel.current?.animate(
      [
        { opacity: 0, transform: 'translateY(9px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 290, easing: 'ease-out' },
    );
  }, [away]);

  const message = away
    ? 'The rider is out on a delivery.'
    : justSaved
      ? 'Saved here. Close the form to test it.'
      : answer
        ? `Welcome back. Saved answer: ${answer}.`
        : 'Try an answer, then close the form.';

  return (
    <div className={away ? 'handset away' : 'handset'}>
      <div className="mini-brand">
        <svg aria-hidden="true" viewBox="0 0 32 32">
          <path
            d="M26 6Q16 1 5 6Q2 20 16 29Q26 22 27 13H15"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
        </svg>
        GigSecure<em>•</em>
      </div>
      <div className="sample" role="group" aria-label="Sample rider assessment">
        <p>{first.text}</p>
        <div id="answers" ref={panel}>
          {first.options.map((option) => (
            <button
              type="button"
              key={option}
              aria-pressed={option === answer}
              onClick={() => {
                storage.set(ANSWER_KEY, option);
                setAnswer(option);
                setJustSaved(true);
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <button
          type="button"
          id="leave-form"
          onClick={() => {
            returning.current = true;
            setJustSaved(false);
            setAway(!away);
          }}
        >
          {away ? 'Reopen form' : 'Close form'}
        </button>
      </div>
      <p className="save-message" role="status">
        {message}
      </p>
    </div>
  );
}
