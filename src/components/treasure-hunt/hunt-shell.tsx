'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import {
  claimDetour,
  crossing,
  logOpen,
  openLog,
  refreshVoyage,
  spread,
  toast,
  trial,
  withdrawOffer,
} from '@/lib/hunt/hunt';
import { useStore } from '@/lib/store';

// Each of these is downloaded the first time somebody opens it.
const LogDialog = dynamic(() => import('./log-dialog'), { ssr: false });
const TrialDialog = dynamic(() => import('./trial-dialog'), { ssr: false });
const PassageDialog = dynamic(() => import('./passage-dialog'), { ssr: false });
const SpreadDialog = dynamic(() => import('./spread-dialog'), { ssr: false });

/** The part of the hunt every portfolio page has. It is a toast and four closed doors. */
export function HuntShell() {
  const pathname = usePathname();
  const message = useStore(toast);
  const log = useStore(logOpen);
  const puzzle = useStore(trial);
  const journey = useStore(crossing);
  const print = useStore(spread);

  useEffect(() => {
    claimDetour();
    const url = new URL(location.href);
    if (url.searchParams.get('hunt') === '1') {
      url.searchParams.delete('hunt');
      history.replaceState(history.state, '', url);
      openLog();
    }
    // The back button can bring a frozen page back after the visitor met the swordsman.
    const thaw = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      refreshVoyage();
      claimDetour();
    };
    addEventListener('pageshow', thaw);
    return () => removeEventListener('pageshow', thaw);
  }, []);

  // Dialogs belong to the page they were opened on.
  useEffect(
    () => () => {
      withdrawOffer();
      logOpen.set(false);
      trial.set(null);
      crossing.set(null);
      spread.set(null);
    },
    [pathname],
  );

  return (
    <>
      <div className={message.on ? 'toast on' : 'toast'} role="status" aria-live="polite">
        {message.text}
      </div>
      {log && <LogDialog />}
      {puzzle && <TrialDialog key={puzzle} id={puzzle} />}
      {journey && <PassageDialog replay={journey.replay} />}
      {print && <SpreadDialog key={print} emperor={print} />}
    </>
  );
}
