import { clamp } from '../math';
import type { Scene } from './scene';

const setWidth = (el: HTMLElement, w: number) => {
  el.style.fontVariationSettings = `"wdth" ${w.toFixed(1)}`;
};

interface Line {
  el: HTMLElement;
  letters: HTMLElement[];
  base: number;
  centres: number[];
  scale: number;
}

/** The name on the horizon. Every letter rides the same tide on Anybody's width axis. */
export class Skyline {
  readonly el: HTMLElement;
  private lines: Line[] = [];
  private pointerX = -9999;
  private hovering = 0;
  private bulge = 0;
  /** Starts at zero so the ripple grows out of the server-painted name. */
  private energy = 0;
  private until = 8;
  private resting = false;

  constructor(el: HTMLElement) {
    this.el = el;
  }

  /** Letters are spans so each can move on its own. The heading keeps its accessible name. */
  build(heroHeight: number) {
    this.resting = false;
    const stacked = innerWidth < 821;
    const words = stacked ? ['TONI', 'ADEKOLA'] : ['TONI ADEKOLA'];
    this.el.innerHTML = words
      .map(
        (word) =>
          `<div class="ln" aria-hidden="true">${[...word]
            .map((c) =>
              c === ' ' ? '<span class="sp"></span>' : `<span${c === 'D' ? ' class="d"' : ''}>${c}</span>`,
            )
            .join('')}</div>`,
      )
      .join('');
    this.lines = [...this.el.children].map((line) => ({
      el: line as HTMLElement,
      letters: [...line.children] as HTMLElement[],
      base: 100,
      centres: [],
      scale: 1,
    }));
    const W = this.el.clientWidth;
    const longest = this.lines[this.lines.length - 1];
    this.el.style.fontSize = '100px';
    longest.letters.forEach((s) => setWidth(s, stacked ? 72 : 96));
    const size = Math.min((100 * W) / longest.el.scrollWidth, heroHeight * (stacked ? 0.138 : 0.254));
    this.el.style.fontSize = size + 'px';
    for (const line of this.lines) {
      let narrow = 50;
      let broad = 150;
      for (let i = 0; i < 9; i++) {
        const middle = (narrow + broad) / 2;
        line.letters.forEach((s) => setWidth(s, middle));
        if (line.el.offsetWidth > W) broad = middle;
        else narrow = middle;
      }
      line.base = narrow;
      const width = line.el.offsetWidth;
      line.centres = line.letters.map((s) => s.offsetLeft + s.offsetWidth / 2);
      line.scale = W / width;
      line.el.style.transform = `scaleX(${line.scale})`;
    }
  }

  wakeUntil(t: number) {
    this.until = t;
  }

  pointer(x: number, over: boolean) {
    this.pointerX = x;
    this.hovering = over ? 1 : 0;
  }

  leave() {
    this.hovering = 0;
  }

  move(t: number, sea: Scene) {
    const W = this.el.clientWidth;
    const left = this.el.offsetLeft;
    if (this.hovering || sea.joy > 0.01) this.until = t + 5;
    this.bulge += (this.hovering - this.bulge) * 0.08;
    this.energy += ((t < this.until ? 1 : 0) - this.energy) * 0.03;
    const idle = this.energy < 0.004 && this.bulge < 0.004 && t >= this.until;
    if (idle && this.resting) return;
    this.resting = idle;
    for (const line of this.lines) {
      const widths = line.centres.map(
        (c, i) =>
          1 +
          (0.2 * this.energy + 0.5 * sea.beat) * Math.sin(t * 0.8 - i * (0.62 + sea.joy)) +
          this.bulge * 1.15 * Math.exp(-(((this.pointerX - left - c * line.scale) / (W * 0.11)) ** 2)),
      );
      // Dividing by the average keeps the whole name the same length.
      const average = widths.reduce((a, b) => a + b) / widths.length;
      line.letters.forEach((s, i) => {
        setWidth(s, clamp((line.base * widths[i]) / average, 50, 150));
        const lift = Math.sin(t * 0.75 + i * 0.8) * 1.6 * this.energy - sea.beat * 9 * (i % 2 ? 1 : 0.35);
        s.style.transform = `translateY(${lift.toFixed(2)}%)`;
      });
    }
    // Measure each line once per frame, after all the writes.
    const measured = this.lines.map((line) => line.el.offsetWidth);
    this.lines.forEach((line, i) => {
      line.el.style.transform = `scaleX(${(W / measured[i]).toFixed(4)})`;
    });
  }
}
