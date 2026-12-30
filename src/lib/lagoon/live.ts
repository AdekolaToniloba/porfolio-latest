import { createStore } from '../store';
import type { LagoonEngine } from './engine';

/** The engine for the homepage on screen, or null anywhere else. Kept apart so the engine can load later. */
export const lagoon = createStore<LagoonEngine | null>(null);

let waiting: (() => void) | undefined;

/** Runs now, or as soon as the engine has arrived. Only the latest request is kept. */
export function whenLagoon(run: (engine: LagoonEngine) => void) {
  waiting?.();
  waiting = undefined;
  const engine = lagoon.get();
  if (engine) return run(engine);
  waiting = lagoon.subscribe(() => {
    const arrived = lagoon.get();
    if (!arrived) return;
    waiting?.();
    waiting = undefined;
    // After everything that listens to a new engine has had its turn.
    setTimeout(() => lagoon.get() === arrived && run(arrived));
  });
}

/** Night or day, including the moment before the engine arrives. */
export const isDark = () =>
  lagoon.get()?.palette.dark ?? (window as Window & { __lagoon?: { dark: boolean } }).__lagoon?.dark ?? false;
