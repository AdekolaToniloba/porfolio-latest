import { track } from '../analytics/track';
import * as sound from '../audio/sound';
import { $, dialogOpen } from '../dom';
import { lagoon } from '../lagoon/live';
import { still } from '../motion/motion';
import { DETOUR_KEY, readHandoff } from './detour';
import { createSignal, createStore } from '../store';
import { storage } from '../storage';
import {
  discovered,
  freshVoyage,
  isComplete,
  joined,
  parseVoyage,
  stoneReady,
  STONES,
  type Emperor,
  type HuntId,
  type Voyage,
} from './progress';

/**
 * The part of the hunt every page carries: saved progress, the discovery listener and which
 * dialog is wanted. Clues, puzzles, ink effects and endings load when they are first needed.
 */
const VOYAGE_KEY = 'laftel-run-1';
/** The invitation is for people who have not seen the map. */
export const INVITED_KEY = 'lagoon-invited-v2';

export type TrialId = 'skybell' | 'room' | 'threads' | 'records' | 'elbaf' | 'seal';

export const voyage = createStore<Voyage>(freshVoyage());
export const logOpen = createStore(false);
export const trial = createStore<TrialId | null>(null);
export const spread = createStore<Emperor | null>(null);
export const crossing = createStore<{ replay: boolean } | null>(null);
/** Offered beside the layout switch after two swaps. */
export const roomOffered = createStore(false);
export const toast = createStore({ text: '', on: false });
/** The line under the enlarged danfo in the log. */
export const logHint = createStore('');

export const freshStart = createSignal();
/** The danfo has finished crossing the Abyss. */
export const abyssLanded = createSignal();
export const found = createSignal<HuntId>();

let saved: string | null = null;

export const savedVoyage = () => storage.get(VOYAGE_KEY);
/** The voyage as text, when the browser could not store it and another document has to be told. */
export const unsavedVoyage = () => (storage.held(VOYAGE_KEY) ? (savedVoyage() ?? undefined) : undefined);

/** Another tab, or a page the browser had frozen, may have moved the voyage on. */
export function refreshVoyage() {
  const stored = savedVoyage();
  if (stored === saved) return;
  const before = voyage.get();
  saved = stored;
  voyage.set(parseVoyage(stored));
  // Discoveries only ever disappear when a new voyage starts, here in another tab.
  if (before.got.some((id) => !voyage.get().got.includes(id))) startAfresh();
}

/** Everything a new voyage forgets besides the saved part. */
function startAfresh() {
  roomOffered.set(false);
  logHint.set('');
  spread.set(null);
  honks = 0;
  withdrawOffer();
  lagoon.get()?.forgetDawn();
  freshStart.emit();
}

if (typeof window !== 'undefined') {
  refreshVoyage();
  addEventListener('storage', (e) => (e.key === VOYAGE_KEY || e.key === null) && refreshVoyage());
}

export function updateVoyage(change: (v: Voyage) => Voyage) {
  refreshVoyage();
  voyage.set(change);
  saved = JSON.stringify(voyage.get());
  storage.set(VOYAGE_KEY, saved);
}

export function resetVoyage() {
  storage.remove(DETOUR_KEY);
  updateVoyage(freshVoyage);
  startAfresh();
}

export const loadCatalogue = () => import('./catalogue');

export async function stamp(id: HuntId) {
  if (still.get()) return null;
  const { drawStamp } = await import('./ink-mark');
  return drawStamp(id);
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;
export function showToast(text: string, ms = 3500) {
  toast.set({ text, on: true });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.set({ text, on: false }), ms);
}

/** These already have their own sound or lettering when they happen. */
const VOICED: HuntId[] = ['snail', 'drums', 'lost'];
const DRAWN: HuntId[] = ['room', 'quake', 'imu', 'dawn', 'seal', 'threads', 'elbaf', 'records'];

export async function discover(id: HuntId) {
  refreshVoyage();
  if (voyage.get().got.includes(id)) {
    if (id === 'dawn') void sound.play(id);
    return;
  }
  if (!voyage.get().got.length) track('hunt_started');
  updateVoyage((v) => discovered(v, id));
  found.emit(id);
  if (!VOICED.includes(id)) void sound.play(id);
  if (!DRAWN.includes(id)) void stamp(id);

  const now = voyage.get();
  // Before the download below, because the crossing can finish first.
  if (isComplete(now) && !logOpen.get()) offerMap(id);
  const { LOG } = await loadCatalogue();
  const group = STONES.findIndex((s) => s.ids.includes(id));
  const message =
    `${LOG[id].title} · ${now.got.length}/19` +
    (stoneReady(now, group) ? ` · ${STONES[group].label} stone recovered` : '');
  if (logOpen.get()) logHint.set(message);
  else showToast(message);
}

let offer: (() => void) | undefined;
/** Takes back a map that has not opened yet. */
export function withdrawOffer() {
  offer?.();
  offer = undefined;
}

/** The nineteenth rubbing opens the map once whatever revealed it has finished. */
function offerMap(id: HuntId) {
  withdrawOffer();
  const show = () => {
    withdrawOffer();
    if (isComplete(voyage.get()) && !voyage.get().ending && !dialogOpen()) openLog();
  };
  if (id === 'seal') {
    offer = abyssLanded.on(show);
  } else if (trial.get()) {
    offer = trial.subscribe(() => !trial.get() && requestAnimationFrame(show));
  } else {
    const timer = setTimeout(show, 1400);
    offer = () => clearTimeout(timer);
  }
}

export function openLog() {
  storage.set(INVITED_KEY, 'seen');
  logOpen.set(true);
}

export function openTrial(id: TrialId) {
  trial.set(id);
}

/** Something small on the roof. The first look counts, later looks replay it. */
export async function inspectRoof(id: HuntId) {
  if (voyage.get().got.includes(id)) {
    void sound.play(id as sound.Cue);
    void stamp(id);
    if (logOpen.get()) logHint.set((await loadCatalogue()).LOG[id].title);
  } else void discover(id);
  lagoon.get()?.hop(110);
}

let honks = 0;
/** Sounds the horn. The fifth in a row brings the drums. */
export function soundHorn() {
  sound.honk();
  honks++;
  const drums = honks === 5;
  if (drums) {
    honks = 0;
    if (lagoon.get()?.startDrums() ?? true) {
      void discover('drums');
      void sound.play('drums');
    }
  }
  if (logOpen.get())
    logHint.set(honks ? `Pám! ${honks} of 5. Keep going…` : 'Five! The drums of liberation.');
  lagoon.get()?.hop(176, 0.6);
}

/** The swordsman lives on the 404, in another document. He leaves a note for this one. */
export function claimDetour() {
  const carried = readHandoff(location.hash);
  if (carried) {
    const place = carried.work ? '#work' : '';
    history.replaceState(history.state, '', location.pathname + location.search + place);
    if (carried.voyage) updateVoyage((v) => joined(v, parseVoyage(carried.voyage!)));
  }
  if (storage.get(DETOUR_KEY) !== 'lost' && !carried?.found) return;
  storage.remove(DETOUR_KEY);
  void discover('lost');
}

/** Down through the Abyss at the foot of the page and up at the top. */
export function crossAbyss({ skip = false, replay = false } = {}) {
  if (crossing.get()) return;
  // Without the engine there is nothing to draw the crossing with, but the button still goes up.
  if (skip || still.get() || !lagoon.get()) {
    arriveAtTop();
    finishCrossing();
  } else crossing.set({ replay });
}

export function arriveAtTop() {
  history.replaceState(history.state, '', '#top');
  scrollTo({ top: 0, behavior: 'instant' });
  lagoon.get()?.wake();
}

export function finishCrossing() {
  const hero = $('#top');
  if (hero) {
    hero.tabIndex = -1;
    hero.focus({ preventScroll: true });
  }
  // Native dialogs can hand focus back to the seal in the footer.
  scrollTo({ top: 0, behavior: 'instant' });
  abyssLanded.emit();
}
