import { createStore } from '../store';
import { storage } from '../storage';
import { measures, providers } from './providers';

const CONSENT_KEY = 'lagoon-consent';
export type Consent = 'unasked' | 'granted' | 'denied';

/** A yes only covers the services it was given for. Adding another one asks again. */
export function parseConsent(saved: string | null, needed: readonly string[]): Consent {
  if (saved === 'denied') return 'denied';
  if (!saved?.startsWith('granted:')) return 'unasked';
  const agreed = saved.slice('granted:'.length).split('+');
  return needed.every((name) => agreed.includes(name)) ? 'granted' : 'unasked';
}

export const consent = createStore<Consent>('unasked');
/** True while the question is on screen, so other invitations can wait. */
export const consentPending = createStore(false);

function read() {
  const before = consent.get();
  consent.set(parseConsent(storage.get(CONSENT_KEY), providers));
  consentPending.set(consent.get() === 'unasked');
  // Scripts that are already running only stop with the page.
  if (before === 'granted' && consent.get() !== 'granted') location.reload();
}

if (typeof window !== 'undefined' && measures) {
  read();
  // The answer can change in another tab, or while the browser had this page frozen.
  addEventListener('storage', (e) => (e.key === CONSENT_KEY || e.key === null) && read());
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    storage.release(CONSENT_KEY);
    read();
  });
}

export function answerConsent(answer: Exclude<Consent, 'unasked'>) {
  storage.set(CONSENT_KEY, answer === 'granted' ? `granted:${providers.join('+')}` : answer);
  consent.set(answer);
  consentPending.set(false);
}

/** Forgets the answer, stops whatever is running and asks again. */
export function reconsider() {
  storage.remove(CONSENT_KEY);
  location.reload();
}
