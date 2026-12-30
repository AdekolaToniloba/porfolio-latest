'use client';

import { useEffect, useRef, useState } from 'react';
import { questions } from '@/data/assessment';
import { need } from '@/lib/dom';
import { discover } from '@/lib/hunt/hunt';
import { still } from '@/lib/motion/motion';
import { storage } from '@/lib/storage';

const ANSWERS_KEY = 'assessment-demo';
const RETURN_KEY = 'back-to-quiz';
/** For this tab only, so another one open on the page doesn't jump to the quiz. */
const returning = {
  set() {
    try {
      sessionStorage.setItem(RETURN_KEY, '1');
    } catch {}
  },
  take() {
    try {
      const was = sessionStorage.getItem(RETURN_KEY) !== null;
      sessionStorage.removeItem(RETURN_KEY);
      return was;
    } catch {
      return false;
    }
  },
};
type Answers = Record<string, string>;

function load(): Answers {
  try {
    const saved: unknown = JSON.parse(storage.get(ANSWERS_KEY) ?? '{}');
    if (!saved || typeof saved !== 'object') return {};
    // Only questions this version still asks.
    return Object.fromEntries(
      questions
        .map(({ id }) => [id, (saved as Answers)[id]])
        .filter(([, answer]) => typeof answer === 'string'),
    );
  } catch {
    return {};
  }
}

const statusFor = (answers: Answers, lasts = true) => {
  const count = Object.keys(answers).length;
  if (count && !lasts) return `${count} of 3 kept for now. Your browser won’t let this page save them.`;
  return count ? `${count} of 3 saved on this device. Nothing is sent.` : 'Nothing saved yet.';
};

/** The assessment in miniature. It keeps answers on the device and survives a reload. */
export function Quiz() {
  const root = useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [status, setStatus] = useState(statusFor({}));
  const [fading, setFading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** What is stored. The screen catches up after the fade. */
  const kept = useRef<Answers>({});
  const swapping = useRef(false);

  useEffect(() => {
    const saved = load();
    const reloaded = returning.take();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- saved answers only exist in the browser
    setAnswers(saved);
    kept.current = saved;
    setStatus((reloaded ? 'Reloaded. ' : '') + statusFor(saved, !storage.held(ANSWERS_KEY)));
    if (reloaded)
      requestAnimationFrame(() => root.current?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    return () => clearTimeout(timer.current);
  }, []);

  function swap(next: Answers, message: string, focus: boolean) {
    kept.current = next;
    swapping.current = true;
    setFading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        setAnswers(next);
        setStatus(message);
        setFading(false);
        swapping.current = false;
        if (focus)
          requestAnimationFrame(() => root.current?.querySelector('h3')?.focus({ preventScroll: true }));
      },
      still.get() ? 0 : 180,
    );
  }

  const question = questions.find(({ id }) => !(id in answers));
  return (
    <div className="quiz" id="quiz" ref={root}>
      <div className={fading ? 'q-body off' : 'q-body'}>
        {question ? (
          <>
            <h3 id="q-text" tabIndex={-1}>
              {question.text}
            </h3>
            <div className="opts" role="group" aria-labelledby="q-text">
              {question.options.map((option) => (
                <button
                  type="button"
                  key={option}
                  onClick={() => {
                    // The outgoing options are still on screen while they fade.
                    if (swapping.current) return;
                    const next = { ...kept.current, [question.id]: option };
                    const lasts = storage.set(ANSWERS_KEY, JSON.stringify(next));
                    swap(next, statusFor(next, lasts), true);
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <h3 tabIndex={-1}>That’s the demo.</h3>
            <p>
              The real assessment scores five areas: income stability, client concentration, your safety net,
              how much you depend on your equipment, and health and lifestyle.
            </p>
          </>
        )}
      </div>
      <p className="q-status" role="status">
        {status}
      </p>
      <details>
        <summary>See what’s stored</summary>
        <pre tabIndex={0}>{JSON.stringify(answers, null, 2)}</pre>
      </details>
      <div className="q-foot">
        <button
          type="button"
          className="txt"
          id="q-reload"
          onClick={() => {
            returning.set();
            location.reload();
          }}
        >
          Reload the page
        </button>
        <button
          type="button"
          className="txt"
          id="q-clear"
          onClick={() => {
            const forgotten = Object.keys(kept.current).length > 0;
            storage.remove(ANSWERS_KEY);
            swap({}, forgotten ? 'When does a form die? When it is forgotten.' : statusFor({}), false);
            if (forgotten) void discover('forgotten');
            need('#q-clear', root.current!).focus({ preventScroll: true });
          }}
        >
          Clear answers
        </button>
      </div>
    </div>
  );
}
