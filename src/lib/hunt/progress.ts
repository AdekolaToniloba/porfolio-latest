/** The rules of Road to Laftel, with no browser APIs, so a whole voyage can be tested. */
export const HUNT_IDS = [
  'drums',
  'dawn',
  'case',
  'hat',
  'horns',
  'band',
  'snail',
  'wano',
  'forgotten',
  'ice',
  'skybell',
  'imu',
  'quake',
  'room',
  'threads',
  'records',
  'elbaf',
  'seal',
  'lost',
] as const;

export type HuntId = (typeof HUNT_IDS)[number];
export type Ending = 'luffy' | 'buggy' | 'blackbeard';
export type Emperor = Ending | 'shanks';

export interface Stone {
  label: string;
  ids: HuntId[];
  x: number;
  y: number;
  /** Quarter turns away from its true bearing at the start of a voyage. */
  turn: number;
}

export const STONES: Stone[] = [
  { label: 'Danfo', ids: ['drums', 'case', 'hat', 'horns', 'band'], x: 76, y: 57, turn: 2 },
  { label: 'Tide', ids: ['dawn', 'imu', 'skybell', 'quake', 'seal'], x: 445, y: 61, turn: 1 },
  { label: 'Workshop', ids: ['snail', 'forgotten', 'ice', 'room', 'lost'], x: 97, y: 168, turn: 3 },
  { label: 'Passage', ids: ['wano', 'threads', 'records', 'elbaf'], x: 414, y: 167, turn: 2 },
];

export interface Voyage {
  got: HuntId[];
  clues: HuntId[];
  rot: number[];
  /** Every remaining hint was opened at once. */
  all: boolean;
  ending: Ending | '';
  /** The hidden Shanks print has been released. */
  scar: boolean;
}

export const freshVoyage = (): Voyage => ({
  got: [],
  clues: [],
  rot: STONES.map((s) => s.turn),
  all: false,
  ending: '',
  scar: false,
});

const isId = (value: unknown): value is HuntId => HUNT_IDS.includes(value as HuntId);
const ids = (value: unknown) => (Array.isArray(value) ? [...new Set(value.filter(isId))] : []);

export function parseVoyage(raw: string | null): Voyage {
  const start = freshVoyage();
  if (!raw) return start;
  try {
    const data = JSON.parse(raw) as Partial<Voyage>;
    const rot = Array.isArray(data.rot) && data.rot.length === STONES.length ? data.rot : start.rot;
    const v: Voyage = {
      got: ids(data.got),
      clues: ids(data.clues),
      rot: rot.map((r, i) => (Number.isInteger(r) ? r & 3 : start.rot[i])),
      all: data.all === true,
      ending: '',
      scar: false,
    };
    // An ending without the voyage behind it would lock the stones for good.
    if (data.ending && ['luffy', 'buggy', 'blackbeard'].includes(data.ending) && isAligned(v)) {
      v.ending = data.ending;
      v.scar = data.scar === true;
    }
    return v;
  } catch {
    return start;
  }
}

export const discovered = (v: Voyage, id: HuntId): Voyage =>
  v.got.includes(id) ? v : { ...v, got: [...v.got, id] };
export const hinted = (v: Voyage, id: HuntId): Voyage =>
  v.clues.includes(id) ? v : { ...v, clues: [...v.clues, id] };
export const unseen = (v: Voyage) => HUNT_IDS.filter((id) => !v.got.includes(id) && !v.clues.includes(id));
export const revealed = (v: Voyage): Voyage => ({ ...v, all: true, clues: [...v.clues, ...unseen(v)] });

/** What was stored and what a page carried when it could not store any more. Nothing is lost. */
export const joined = (stored: Voyage, carried: Voyage): Voyage =>
  stored.ending
    ? stored
    : {
        ...carried,
        got: [...new Set([...stored.got, ...carried.got])],
        clues: [...new Set([...stored.clues, ...carried.clues])],
        all: stored.all || carried.all,
      };

export const isComplete = (v: Voyage) => v.got.length === HUNT_IDS.length;
export const stoneReady = (v: Voyage, i: number) => STONES[i].ids.every((id) => v.got.includes(id));
export const isAligned = (v: Voyage) => isComplete(v) && v.rot.every((r) => r === 0);
export const turned = (v: Voyage, i: number): Voyage =>
  stoneReady(v, i) && !v.ending ? { ...v, rot: v.rot.map((r, n) => (n === i ? (r + 1) % 4 : r)) } : v;

/** Hints decide which emperor lands first: none, some, or the whole log laid open. */
export function landed(v: Voyage): Voyage {
  if (!isAligned(v) || v.ending) return v;
  const open = v.all || v.clues.length === HUNT_IDS.length;
  return { ...v, ending: open ? 'blackbeard' : v.clues.length ? 'buggy' : 'luffy' };
}
