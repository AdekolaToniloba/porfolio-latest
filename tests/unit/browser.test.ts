import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseConsent } from '@/lib/analytics/consent';
import { handoff, readHandoff } from '@/lib/hunt/detour';
import { storage } from '@/lib/storage';

afterEach(() => vi.unstubAllGlobals());

describe('storage', () => {
  it('reads back what a full disk refused, until writing works again', () => {
    const disk = new Map([['k', 'old']]);
    let full = true;
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => disk.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (full) throw new Error('QuotaExceededError');
        disk.set(k, v);
      },
      removeItem: (k: string) => disk.delete(k),
    });
    expect(storage.set('k', 'new')).toBe(false);
    expect(storage.get('k')).toBe('new');
    full = false;
    expect(storage.set('k', 'newer')).toBe(true);
    expect(disk.get('k')).toBe('newer');
    expect(storage.get('k')).toBe('newer');
    expect(storage.held('k')).toBe(false);
    storage.remove('k');
    expect(storage.get('k')).toBeNull();
  });
});

describe('analytics consent', () => {
  it('only covers the services that were named', () => {
    expect(parseConsent('granted:Google Analytics', ['Google Analytics'])).toBe('granted');
    expect(parseConsent('granted:Google Analytics', ['Google Analytics', 'Microsoft Clarity'])).toBe(
      'unasked',
    );
    expect(parseConsent('granted', ['Google Analytics'])).toBe('unasked');
    expect(parseConsent('denied', ['Google Analytics', 'Microsoft Clarity'])).toBe('denied');
  });
});

describe('a visitor who changes their mind in another tab', () => {
  /** A browser window with a full disk, as far as these modules can tell. */
  async function openTab(disk: Map<string, string>, room: { full: boolean }) {
    const heard: Record<string, Array<(e: object) => void>> = {};
    const sent: unknown[] = [];
    const reload = vi.fn();
    const localStorage = {
      getItem: (k: string) => disk.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (room.full) throw new Error('QuotaExceededError');
        disk.set(k, v);
      },
      removeItem: (k: string) => disk.delete(k),
    };
    const listen = (type: string, run: (e: object) => void) => (heard[type] ??= []).push(run);
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_GA_ID', 'G-TEST');
    vi.stubGlobal('localStorage', localStorage);
    vi.stubGlobal('addEventListener', listen);
    vi.stubGlobal('location', { reload });
    vi.stubGlobal('window', { gtag: (...args: unknown[]) => sent.push(args) });
    const consent = await import('@/lib/analytics/consent');
    const { track } = await import('@/lib/analytics/track');
    return {
      ...consent,
      track,
      sent,
      reload,
      tell: (type: string, e: object) => heard[type].forEach((run) => run(e)),
    };
  }

  it.each([
    ['at once', 'storage', { key: 'lagoon-consent' }],
    ['when a frozen page comes back', 'pageshow', { persisted: true }],
  ])('stops measuring %s, even if the yes was never stored', async (_, type, event) => {
    const disk = new Map<string, string>();
    const room = { full: true };
    const tab = await openTab(disk, room);
    tab.track('cv_download');
    expect(tab.sent).toHaveLength(0);
    tab.answerConsent('granted');
    tab.track('cv_download');
    expect(tab.sent).toHaveLength(1);
    room.full = false;
    disk.set('lagoon-consent', 'denied');
    tab.tell(type, event);
    expect(tab.consent.get()).toBe('denied');
    expect(tab.reload).toHaveBeenCalledOnce();
    tab.track('cv_download');
    expect(tab.sent).toHaveLength(1);
    vi.unstubAllEnvs();
  });
});

describe('the detour', () => {
  it('carries a voyage in the fragment and shrugs off a broken one', () => {
    expect(readHandoff(handoff({ found: true, voyage: '{"got":["hat"]}' }))).toEqual({
      found: true,
      work: false,
      voyage: '{"got":["hat"]}',
    });
    expect(readHandoff('#laftel=%')).toEqual({});
    expect(readHandoff('#work')).toBeNull();
  });
});
