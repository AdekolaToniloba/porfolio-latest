import { storage } from '../storage';

export const DETOUR_KEY = 'laftel-detour';

/** Left on the 404 for the homepage to find. False when the browser would not keep it. */
export const rememberDetour = () => storage.set(DETOUR_KEY, 'lost');

const PREFIX = '#laftel=';

interface Handoff {
  found?: boolean;
  /** The saved voyage, as stored. */
  voyage?: string;
  /** Land on the work instead of the top. */
  work?: boolean;
}

/**
 * The swordsman lives in another document. Where storage is blocked, the voyage travels there and
 * back in the fragment, which browsers never send to a server.
 */
export const handoff = (cargo: Handoff) => PREFIX + encodeURIComponent(JSON.stringify(cargo));

export function readHandoff(hash: string): Handoff | null {
  if (!hash.startsWith(PREFIX)) return null;
  try {
    const cargo = JSON.parse(decodeURIComponent(hash.slice(PREFIX.length))) as Handoff | null;
    return {
      found: cargo?.found === true,
      work: cargo?.work === true,
      voyage: typeof cargo?.voyage === 'string' ? cargo.voyage : undefined,
    };
  } catch {
    return {};
  }
}
