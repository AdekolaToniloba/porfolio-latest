import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { lightScript } from '@/lib/lagoon/boot';
import { clampHour, lagosHour, orbX, timeText } from '@/lib/lagoon/clock';
import { SKY_STOPS, themeAt } from '@/lib/lagoon/palette';
import { approach, float, hopStep } from '@/lib/lagoon/physics';
import { FrameGovernor } from '@/lib/lagoon/quality';
import { ROWS, rowBaselines, tideEdge, waterY } from '@/lib/lagoon/waves';

describe('the water', () => {
  const rows = rowBaselines(900, 0.6);

  it('lays fifteen rows from the horizon down', () => {
    expect(rows).toHaveLength(ROWS);
    for (let i = 1; i < rows.length; i++) expect(rows[i]).toBeGreaterThan(rows[i - 1]);
    expect(rows[0]).toBeGreaterThanOrEqual(900 * 0.6 - 1);
  });

  it('is continuous, finite and repeatable', () => {
    for (let i = 0; i < ROWS; i++)
      for (let x = 0; x < 1440; x += 90) {
        const y = waterY(x, i, 3.2, 1440, rows);
        expect(Number.isFinite(y)).toBe(true);
        expect(waterY(x, i, 3.2, 1440, rows)).toBe(y);
        expect(Math.abs(waterY(x + 1, i, 3.2, 1440, rows) - y)).toBeLessThan(2);
      }
  });

  it('keeps every project boundary inside its strip', () => {
    for (let i = 0; i < 6; i++)
      for (let t = 0; t <= 1; t += 0.02) {
        expect(tideEdge(t, i)).toBeGreaterThanOrEqual(0);
        expect(tideEdge(t, i)).toBeLessThanOrEqual(1);
      }
  });
});

describe('the hull', () => {
  it('leans with the slope under it and lies flat on flat water', () => {
    expect(float(() => 500, 400, 200).ang).toBeCloseTo(0);
    expect(float((x) => 500 - x * 0.1, 400, 200).ang).toBeLessThan(0);
    expect(float((x) => 500 + x * 0.1, 400, 200).ang).toBeGreaterThan(0);
  });

  it('comes back down after a hop', () => {
    let hop = 0;
    let velocity = 176;
    let highest = 0;
    for (let i = 0; i < 600; i++) {
      [hop, velocity] = hopStep(hop, velocity, 1 / 60);
      highest = Math.max(highest, hop);
    }
    expect(highest).toBeGreaterThan(5);
    expect(hop).toBeCloseTo(0, 1);
  });

  it('approaches a target at the same rate at any frame rate', () => {
    const run = (fps: number) => {
      let x = 0;
      for (let i = 0; i < fps; i++) x = approach(x, 1, 2.65, 1 / fps);
      return x;
    };
    expect(run(30)).toBeCloseTo(run(120), 5);
  });
});

describe('the light', () => {
  it('reads Lagos time from any clock', () => {
    expect(lagosHour(new Date('2026-06-01T23:30:00Z'))).toBeCloseTo(0.5);
    expect(lagosHour(new Date('2026-06-01T11:00:00Z'))).toBeCloseTo(12);
    expect(clampHour(3)).toBe(23);
    expect(timeText(9.999)).toBe('10:00');
    expect(orbX(23, true)).toBeCloseTo(0.9);
  });

  /** The inline script has to agree with the engine, or the page flashes when it takes over. */
  it.each([5, 6.4, 13, 18.5, 23])('paints the engine’s palette before hydration at %s', (hour) => {
    const set: Record<string, string> = {};
    const window: Record<string, unknown> = {};
    runInNewContext(lightScript, {
      window,
      document: {
        documentElement: {
          style: { setProperty: (k: string, v: string) => (set[k] = v) },
          classList: { add() {} },
        },
      },
      location: { search: `?h=${hour}` },
      sessionStorage: { getItem: () => null },
      localStorage: { getItem: () => null },
      matchMedia: () => ({ matches: false }),
      URLSearchParams,
      Intl,
    });
    const { vars, palette } = themeAt(hour, SKY_STOPS);
    expect(set).toEqual(vars);
    expect(window.__lagoon).toEqual({ hour, live: false, dark: palette.dark });
  });

  it('still paints when storage is blocked', () => {
    const set: Record<string, string> = {};
    const blocked = {
      getItem() {
        throw new Error('blocked');
      },
    };
    runInNewContext(lightScript, {
      window: {},
      document: {
        documentElement: {
          style: { setProperty: (k: string, v: string) => (set[k] = v) },
          classList: { add() {} },
        },
      },
      location: { search: '' },
      sessionStorage: blocked,
      localStorage: blocked,
      matchMedia: () => ({ matches: false }),
      URLSearchParams,
      Intl,
    });
    expect(set['--skyT']).toBeTruthy();
  });
});

describe('adaptive quality', () => {
  it('steps down on a slow device and leaves a fast one alone', () => {
    const slow = new FrameGovernor();
    const fast = new FrameGovernor();
    for (let i = 0; i < 1200; i++) {
      slow.sample(0.05);
      fast.sample(0.0166);
    }
    expect(slow.level).toBeGreaterThan(0);
    expect(fast.level).toBe(0);
  });
});
