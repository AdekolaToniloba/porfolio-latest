'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { play, ring, stopRing } from '@/lib/audio/sound';
import { wait } from '@/lib/dom';
import { discover } from '@/lib/hunt/hunt';
import { still } from '@/lib/motion/motion';

type State = 'idle' | 'sending' | 'stuck' | 'done' | 'fail';
type Network = 'good' | 'slow' | 'none';

const NETWORKS: Array<{ id: Network; label: string; note: string }> = [
  { id: 'good', label: 'Good', note: 'Good connection.' },
  { id: 'slow', label: 'Slow', note: 'Slow connection. Confirmation may take a moment.' },
  { id: 'none', label: 'None', note: 'No connection.' },
];

/** A transfer button that says what it knows, and only that. */
export function PayDemo() {
  const [state, setState] = useState<State>('idle');
  const [status, setStatus] = useState('A demo. No real money moves.');
  const [network, setNetwork] = useState<Network>('good');
  const button = useRef<HTMLButtonElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const attempt = useRef(0);

  useEffect(
    () => () => {
      attempt.current++;
      stopRing();
    },
    [],
  );

  /** The two stripes on the bus become the progress bar. */
  function progress(p: number, ms: number, easing = 'cubic-bezier(.3,.6,.3,1)') {
    button.current?.querySelectorAll('i').forEach((stripe, n) => {
      const instant = still.get();
      stripe.style.transition = `transform ${instant ? 0 : ms}ms ${easing} ${instant ? 0 : n * 70}ms`;
      stripe.style.setProperty('--p', String(p));
    });
  }

  /** The old label rolls up and out as the new one arrives. */
  function say(next: State, text: string, message: string) {
    setState(next);
    setStatus(message);
    const host = label.current;
    const old = host?.lastElementChild;
    if (!host || !old || old.textContent === text) return;
    host.querySelectorAll('.outgo').forEach((x) => x.remove());
    const fresh = document.createElement('b');
    fresh.textContent = text;
    fresh.className = 'in';
    host.append(fresh);
    void fresh.offsetWidth;
    fresh.className = '';
    old.className = 'outgo';
    old.setAttribute('aria-hidden', 'true');
    setTimeout(() => old.remove(), 500);
  }

  function reset(message = 'A demo. No real money moves.') {
    stopRing();
    attempt.current++;
    progress(0, 300);
    say('idle', 'Send ₦5,000', message);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (state === 'sending' || state === 'stuck') return;
    if (state === 'done') return reset();
    const mine = ++attempt.current;
    const stale = () => mine !== attempt.current;
    say('sending', 'Sending', 'Talking to the bank.');
    progress(network === 'none' ? 0.22 : 0.7, network === 'none' ? 600 : 800);
    if (network === 'none') {
      await wait(1100);
      if (stale()) return;
      progress(0, 500, 'cubic-bezier(.34,1.5,.64,1)');
      return say(
        'fail',
        'Try again',
        'No network. Nothing has left your account, so it is safe to try again.',
      );
    }
    if (network === 'slow') {
      await wait(1300);
      if (stale()) return;
      say(
        'stuck',
        'Still sending',
        "Purupurupuru. The network is slow and the bank hasn't confirmed yet. Hold on before you send it again.",
      );
      ring();
      progress(0.86, 2400, 'linear');
      await wait(2500);
    } else await wait(850);
    if (stale()) return;
    progress(1, 260);
    await wait(330);
    if (stale()) return;
    progress(0, 0);
    if (network === 'slow') {
      stopRing();
      void play('snail');
      void discover('snail');
    }
    say(
      'done',
      'Sent',
      `${network === 'slow' ? 'Gacha. ' : ''}Mama Tobi has ₦5,000. Press again to start over.`,
    );
  }

  return (
    <form className="pay" id="pay" data-state={state} onSubmit={submit}>
      <div className="pay-top">
        <span>To Mama Tobi, for jollof</span>
        <output className="amount">₦5,000</output>
      </div>
      <fieldset>
        <legend>Network</legend>
        {NETWORKS.map(({ id, label: name, note }) => (
          <label key={id}>
            <input
              type="radio"
              name="net"
              value={id}
              checked={network === id}
              onChange={() => {
                setNetwork(id);
                reset(note);
              }}
            />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
      <button className="send" type="submit" ref={button}>
        <i />
        <i />
        <span className="lbl" ref={label} dangerouslySetInnerHTML={{ __html: '<b>Send ₦5,000</b>' }} />
      </button>
      <p className="status" role="status">
        {status}
      </p>
    </form>
  );
}
