'use client';

import { useEffect, useRef, useState } from 'react';
import { consentPending } from '@/lib/analytics/consent';
import { dialogOpen, need } from '@/lib/dom';
import { found, INVITED_KEY, logOpen, openLog, trial, voyage } from '@/lib/hunt/hunt';
import { storage } from '@/lib/storage';

/** Offers the hunt once, after the hero settles. No focus trap and no hints spent. */
export function HuntTicket() {
  const ticket = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  const [short, setShort] = useState(false);

  useEffect(() => {
    const preview = new URLSearchParams(location.search).get('invite') === '1';
    let timer: ReturnType<typeof setTimeout> | undefined;
    const offer = () => {
      const { got, clues } = voyage.get();
      if (!preview && (storage.get(INVITED_KEY) || got.length || clues.length)) return;
      // Never greet a visitor with two notices at once.
      if (document.hidden || scrollY > 45 || dialogOpen() || consentPending.get()) return;
      const compact = matchMedia('(max-width:740px), (max-height:690px)');
      setShort(compact.matches);
      compact.addEventListener('change', (e) => setShort(e.matches), { signal: teardown.signal });
      setShown(true);
      storage.set(INVITED_KEY, 'seen');
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(offer, 2300);
    };
    schedule();
    const teardown = new AbortController();
    document.addEventListener(
      'visibilitychange',
      () => !document.hidden && !storage.get(INVITED_KEY) && schedule(),
      { signal: teardown.signal },
    );
    const off = consentPending.subscribe(() => !consentPending.get() && schedule());
    return () => {
      clearTimeout(timer);
      teardown.abort();
      off();
    };
  }, []);

  function putAway() {
    const refocus = ticket.current?.contains(document.activeElement);
    setShown(false);
    if (refocus) need('.deck .logbtn').focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!shown) return;
    const { signal, abort } = (() => {
      const c = new AbortController();
      return { signal: c.signal, abort: () => c.abort() };
    })();
    const hide = () => setShown(false);
    addEventListener('keydown', (e) => e.key === 'Escape' && putAway(), { signal });
    document.addEventListener('pointerdown', (e) => !ticket.current?.contains(e.target as Node) && hide(), {
      capture: true,
      passive: true,
      signal,
    });
    addEventListener('scroll', () => scrollY > 45 && hide(), { passive: true, signal });
    const offs = [found.on(hide), logOpen.subscribe(hide), trial.subscribe(hide)];
    return () => {
      abort();
      offs.forEach((off) => off());
    };
  }, [shown]);

  const copy = short
    ? 'Find 19 manga Easter eggs for a secret ending.'
    : 'I hid 19 manga Easter eggs around the site. Find them all for a secret ending.';

  return (
    <>
      <div className="sr-text" id="ticket-announcement" role="status">
        {shown && `Road to Laftel. ${copy} Open the map to join.`}
      </div>
      <aside className="hunt-ticket" hidden={!shown} aria-labelledby="ticket-title" ref={ticket}>
        <button
          className="ticket-close"
          type="button"
          aria-label="Dismiss treasure hunt invitation"
          onClick={putAway}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3 3L17 17M17 3L3 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
        <strong id="ticket-title">Road to Laftel</strong>
        <svg className="ticket-course" viewBox="0 0 100 44" aria-hidden="true" fill="none">
          <path
            d="M4 33C12 17 30 16 42 21S52 36 43 34C31 31 39 11 74 16"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeDasharray="3 5"
            strokeLinecap="round"
          />
          <path d="M74 9Q83 12 96 26M93 5L76 28" stroke="#bb251b" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <p>{copy}</p>
        <button
          type="button"
          className="ticket-open"
          aria-haspopup="dialog"
          onClick={() => {
            putAway();
            openLog();
          }}
        >
          Open the map <span aria-hidden="true">→</span>
        </button>
      </aside>
    </>
  );
}
