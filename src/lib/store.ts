import { useSyncExternalStore } from 'react';

/**
 * A tiny observable value. The animation engine, the hunt and React all read from these, so a
 * frame loop can change state without re-rendering anything that has not asked for it.
 */
export interface Store<T> {
  get(): T;
  set(next: T | ((previous: T) => T)): void;
  subscribe(listener: () => void): () => void;
  /** What the server rendered. React uses it for the first client pass. */
  readonly initial: T;
}

export function createStore<T>(initial: T): Store<T> {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    initial,
    get: () => value,
    set(next) {
      const resolved = typeof next === 'function' ? (next as (previous: T) => T)(value) : next;
      if (Object.is(resolved, value)) return;
      value = resolved;
      for (const listener of [...listeners]) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Selectors must return a primitive or a reference held by the store. */
export function useStore<T, S = T>(
  store: Store<T>,
  select: (value: T) => S = (value) => value as unknown as S,
): S {
  return useSyncExternalStore(
    store.subscribe,
    () => select(store.get()),
    () => select(store.initial),
  );
}

export interface Signal<T = void> {
  on(listener: (detail: T) => void): () => void;
  emit(detail: T): void;
}

export function createSignal<T = void>(): Signal<T> {
  const listeners = new Set<(detail: T) => void>();
  return {
    on(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    emit(detail) {
      for (const listener of [...listeners]) listener(detail);
    },
  };
}
