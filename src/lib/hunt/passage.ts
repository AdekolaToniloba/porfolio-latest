import { play } from '../audio/sound';
import { ease, clamp as unit, mix as lerp } from '../math';
import { lagoon } from '../lagoon/live';
import type { Palette } from '../lagoon/palette';
import type { Scene } from '../lagoon/scene';
import { still } from '../motion/motion';
import { arriveAtTop } from './hunt';
import { INK, paintSigil } from './sigil';
import { paintImu } from './imu';

/** Milliseconds. The whole crossing takes under three and a half seconds. */
const LAND_AT = 1570;
const EMERGE_AT = 2020;
const DURATION = 3450;

/**
 * The boat never leaves the water renderer. For the length of the crossing this replaces its
 * ordinary pose on row 10, so the nearer waves still cover the keel and the fire in front of it.
 */
export function crossThePassage(canvas: HTMLCanvasElement, replay: boolean, close: () => void) {
  const engine = lagoon.get()!;
  const { sea, sea2 } = engine;
  const c = canvas.getContext('2d')!;
  const began = performance.now();
  // A shorter crossing on later visits keeps this useful as navigation.
  const rate = replay ? 1.55 : 1;
  let beat = 0;
  let frame = 0;
  let over = false;
  let arrived = false;
  let emerged = false;
  let splashed = false;

  function carry(scene: Scene, t: number, palette: Palette) {
    const out = scene === sea;
    const ms = out ? beat - EMERGE_AT : beat;
    if (ms < 0 || (!out && ms > 1200) || !scene.pose) return;
    const { bx, w, y0, y1, ang } = scene.pose;
    const water = (y0 + y1) * 0.5;
    const moved = out ? 1 - ease((ms - 560) / 690) : ease(ms / 540);
    if (moved === 0) return scene.drawBoat(t, palette);
    const ctx = scene.x;
    const scale = lerp(w / 208, Math.min(scene.W / 405, scene.H / 490, 1.52), moved);
    const centre = lerp(bx, scene.W * 0.5, moved);
    const level = lerp(water, scene.H * (out ? 0.737 : 0.78), moved);
    const opening = (out ? ease(ms / 374) : ease(ms / 480)) * (out ? 1 - ease((ms - 800) / 420) : 1);
    // The bow tips down under acceleration, then pitches back on the way up.
    const sink = out ? 1 - ease((ms - 245) / 437) : unit((ms - 502) / 504) ** 2;
    const lift = out ? Math.sin(Math.PI * unit((ms - 375) / 838)) : Math.sin(Math.PI * unit(ms / 654));
    const roll = out
      ? -0.23 * lift + 0.085 * Math.sin(2 * Math.PI * unit((ms - 655) / 574))
      : 0.36 * sink - 0.09 * lift;
    const y = 161 * sink - lift * (out ? 67 : 26);
    ctx.save();
    ctx.translate(centre, level);
    ctx.scale(scale, scale);
    paintSigil(ctx, beat / 1000, opening, opening, () => {
      if (sink >= 1) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-420, -620, 840, 648);
      ctx.clip();
      // The live sprite, with its roof clues and the current route.
      scene.drawBoat(
        t,
        palette,
        { bx: 0, y0: y, y1: y, ang: ang * (1 - moved) + roll, w: 208, h: (208 * 190) / 330 },
        1 - moved,
      );
      ctx.restore();
    });
    ctx.restore();
  }

  function restore() {
    if (over) return false;
    over = true;
    cancelAnimationFrame(frame);
    sea.transit = sea2.transit = null;
    canvas.width = canvas.height = 1;
    return true;
  }

  function land() {
    if (arrived) return;
    arrived = true;
    arriveAtTop();
  }

  function tick(time: number) {
    beat = Math.max(0, (time - began) * rate);
    if (still.get() || beat >= DURATION) return close();
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    if (beat >= LAND_AT) land();
    if (beat >= EMERGE_AT && !emerged) {
      emerged = true;
      void play('emerge');
    }
    if (beat >= EMERGE_AT + 1160 && !splashed) {
      splashed = true;
      sea.splash(sea.busX * sea.W, sea.rows[10], 1.6);
      sea.hopV = 82;
    }
    const cover = ease((beat - 915) / 315) * (1 - ease((beat - 2060) / 315));
    if (cover > 0) {
      const water = arrived ? sea : sea2;
      const origin = water.canvas.getBoundingClientRect();
      c.fillStyle = INK;
      c.beginPath();
      c.arc(
        w * 0.5,
        origin.top + origin.height * (arrived ? 0.737 : 0.78),
        Math.hypot(w, h) * cover,
        0,
        2 * Math.PI,
      );
      c.fill();
      if (cover === 1) paintImu(c, w, h, (beat - 1230) / 830);
    }
    frame = requestAnimationFrame(tick);
  }

  sea.transit = sea2.transit = carry;
  frame = requestAnimationFrame(tick);

  return {
    /** The dialog has closed, at the end or because someone skipped. */
    finish() {
      if (!restore()) return;
      land();
      engine.draw(0);
    },
    cancel: restore,
  };
}
