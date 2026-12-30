import type { ProjectId } from '@/data/projects';
import { storage } from './storage';
import { createStore } from './store';

const LAYOUT_KEY = 'lagoon-layout';

/** Waves is the default. The browser remembers a preference for the compact Index. */
export const waves = createStore(true);

if (typeof window !== 'undefined') waves.set(storage.get(LAYOUT_KEY) !== 'index');

/** The project whose print is on show in the Index. */
export const selected = createStore<ProjectId>('gigsecure');

export function setWaves(on: boolean) {
  waves.set(on);
  storage.set(LAYOUT_KEY, on ? 'waves' : 'index');
}
