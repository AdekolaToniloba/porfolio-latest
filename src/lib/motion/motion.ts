import { createStore } from '../store';
import { storage } from '../storage';

export const MOTION_KEY = 'lagoon-motion';

/** `true` holds every scene on a composed still frame. */
export const still = createStore(false);

const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)');

function apply(value: boolean) {
  still.set(value);
  document.documentElement.classList.toggle('quiet', value);
}

if (typeof window !== 'undefined') {
  const query = prefersStill();
  apply(query.matches || storage.get(MOTION_KEY) === 'paused');
  query.addEventListener('change', (e) => apply(e.matches || storage.get(MOTION_KEY) === 'paused'));
}

export function toggleMotion() {
  const next = !still.get();
  if (next) storage.set(MOTION_KEY, 'paused');
  else storage.remove(MOTION_KEY);
  apply(next);
}
