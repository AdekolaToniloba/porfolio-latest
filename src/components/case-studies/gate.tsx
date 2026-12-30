'use client';

import { useEffect, useRef, useState } from 'react';
import { isWide, wait } from '@/lib/dom';
import { discover, freshStart } from '@/lib/hunt/hunt';
import { still } from '@/lib/motion/motion';
import { onSight } from './on-sight';

const TESTS = 32;
/** The test for whatever someone has just broken. */
const BROKEN = 18;
type Mark = '' | 'ok' | 'bad';
const blank = (): Mark[] => Array<Mark>(TESTS).fill('');

/** Nothing leaves the park until the tests pass. The first run always fails. */
export function Gate() {
  const gate = useRef<HTMLDivElement>(null);
  const bus = useRef<HTMLImageElement>(null);
  const attempt = useRef(0);
  const passes = useRef(0);
  const fixed = useRef(false);
  const busy = useRef(false);
  const [marks, setMarks] = useState(blank);
  const [state, setState] = useState<'' | 'open' | 'open frozen'>('');
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('0 of 32 sample tests passed');
  const [action, setAction] = useState('Run the tests');

  async function run() {
    if (busy.current) return;
    const mine = ++attempt.current;
    const stale = () => mine !== attempt.current;
    const lane = gate.current!.clientWidth;
    const car = bus.current!;
    const barrier = lane * (isWide() ? 0.46 : 0.64) - car.offsetWidth - (isWide() ? 40 : 6);
    setState('');
    busy.current = true;
    setRunning(true);
    setMarks(blank());
    setMessage('Running 32 sample tests');
    car.style.transition = 'none';
    car.style.transform = `translateX(${Math.max(0, barrier - 160)}px)`;
    void car.offsetWidth;
    car.style.transition = '';
    car.style.transform = `translateX(${Math.max(0, barrier)}px)`;
    if (!still.get()) await wait(500);
    for (let i = 0; i < TESTS; i++) {
      if (stale()) return;
      const mark = i === BROKEN && !fixed.current ? 'bad' : 'ok';
      setMarks((all) => all.map((m, n) => (n === i ? mark : m)));
      if (!still.get()) await wait(30 + 44 * Math.abs(Math.sin(i * 1.9)));
    }
    if (!still.get()) await wait(250);
    if (stale()) return;
    if (!fixed.current) {
      busy.current = false;
      setRunning(false);
      fixed.current = true;
      setMessage('1 of 32 failed: keeps the first answer after a reload. The danfo waits.');
      setAction('Fix it and rerun');
      return;
    }
    setState('open');
    passes.current++;
    if (!still.get()) await wait(320);
    if (stale()) return;
    car.style.transform = `translateX(${lane - car.offsetWidth}px)`;
    busy.current = false;
    setRunning(false);
    setAction('Run it again');
    if (passes.current < 2) return setMessage('All 32 passed. Off it goes.');
    setMessage('All 32 passed. The bay froze over.');
    setState('open frozen');
    void discover('ice');
  }

  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    const off = onSight(gate.current!, () => void latest.current(), 0.5);
    const reset = freshStart.on(() => {
      // A run from the last voyage doesn't count for this one.
      attempt.current++;
      passes.current = 0;
      fixed.current = false;
      busy.current = false;
      setRunning(false);
      setState('');
      setMarks(blank());
      setMessage('0 of 32 sample tests passed');
      setAction('Run the tests');
      bus.current!.style.transform = '';
    });
    return () => {
      off();
      reset();
      // eslint-disable-next-line react-hooks/exhaustive-deps -- a counter, and the latest value is wanted
      attempt.current++;
    };
  }, []);

  return (
    <div className={state ? `gate ${state}` : 'gate'} id="gate" ref={gate}>
      <div className="tests" aria-hidden="true">
        {marks.map((mark, i) => (
          <i key={i} className={mark || undefined} />
        ))}
      </div>
      <div className="lane">
        {/* eslint-disable-next-line @next/next/no-img-element -- vector */}
        <img className="gatebus" src="/lagoon/img/danfo.svg" alt="" width="330" height="190" ref={bus} />
        <span className="barrier" aria-hidden="true" />
        <div className="stripes" aria-hidden="true" />
      </div>
      <div className="gate-foot">
        <output id="gate-out">{message}</output>
        <button type="button" className="btn" id="gate-run" disabled={running} onClick={() => void run()}>
          {action}
        </button>
      </div>
    </div>
  );
}
