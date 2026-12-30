import { ease } from '../math';
import { disc, INK, TAU } from './sigil';

// Silhouette, eyes and hem, in the panel's own coordinates.
const robe = new Path2D(
  'M-11 -72 L-15 -240 L-8 -265 L-20 -322 Q-11 -319 -5 -271 L-2 -337 Q3 -342 4 -270 L19 -324 Q18 -288 12 -259 L11 -72 Q48 -55 51 -3 Q57 80 78 109 L67 114 Q87 209 123 253 Q158 288 257 305 L353 372 V1200 H-353 V372 L-245 308 Q-137 295 -112 242 Q-89 206 -66 112 L-79 107 Q-60 67 -52 -3 Q-50 -58 -11 -72Z',
);
const eye = new Path2D('M-11 1Q-1 -8 11 -1Q3 8 -11 1Z');
const wing = new Path2D('M0 0Q-24 -26 -24 -11Q-24 -1 -11 0Q-17 9 -7 8Q-2 7 0 0Z');
const ivory = '#fff3d9';
let tone: CanvasPattern | null = null;
function halftone(c: CanvasRenderingContext2D) {
  if (!tone) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 12;
    const pen = tile.getContext('2d')!;
    disc(pen, 3, 3, 2.4, INK);
    disc(pen, 9, 9, 2.4, INK);
    tone = c.createPattern(tile, 'repeat');
  }
  return tone!;
}
function butterfly(c: CanvasRenderingContext2D, x: number, y: number, size: number, t: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.35 + 0.2 * Math.sin(t * 6));
  c.scale(size, size);
  c.fillStyle = '#abeddb';
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign * (0.63 + 0.36 * Math.cos(23 * t)), 1);
    c.fill(wing);
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.stroke(wing);
    c.restore();
  }
  c.restore();
}
/** One panel of the watcher in the garden. `q` runs from 0 to 1 while it is on screen. */
export function paintImu(c: CanvasRenderingContext2D, w: number, h: number, q: number) {
  const exposure = ease(q / 0.21) * (1 - ease((q - 0.76) / 0.24));
  if (exposure <= 0) return;
  c.save();

  c.translate(w * 0.5, h * 0.51);
  const scale = Math.min(h / 755, w / 427) * (1 + 0.105 * ease(q));
  c.scale(scale, scale);
  const radius = Math.hypot(w, h) / scale;
  const mist = c.createRadialGradient(0, -63, 96, 0, -20, 470);
  mist.addColorStop(0, '#e6dfc7');
  mist.addColorStop(0.5, '#817488');
  mist.addColorStop(0.92, INK);
  disc(c, 0, 0, 475, mist);
  c.fillStyle = halftone(c);
  c.fillRect(-470, -485, 940, 970);
  disc(c, 0, -126, 153, INK);
  disc(c, 0, -126, 148, ivory);
  c.save();
  // Pen strokes angle in from the panel edges.
  c.fillStyle = INK;
  for (let n = 0; n < 157; n++) {
    const a = (n * TAU) / 157;
    const r = 186 + 87 * Math.sin(n * 3.9) ** 2 + 93 * Math.cos(n * 5.63) ** 2 - 14 * ease(q);
    c.save();
    c.rotate(a);
    c.beginPath();
    c.moveTo(r, 0);
    c.lineTo(radius, -6);
    c.lineTo(radius, 10 + (n % 11));
    c.fill();
    c.restore();
  }
  c.restore();
  c.fillStyle = '#070610';
  c.strokeStyle = ivory;
  c.lineWidth = 4;
  c.stroke(robe);
  c.fill(robe);
  c.fillStyle = '#211b2b';
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    c.fill(
      new Path2D(
        'M13 -64Q46 -44 47 -5Q52 65 71 106L61 108Q58 74 46 31Q43 -42 13 -64M61 124Q91 259 145 279Q92 256 68 215L33 131Q72 270 122 310Q72 278 61 124',
      ),
    );
    c.restore();
  }
  const open = ease((q - 0.15) / 0.23);
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(sign * 23, -12);
    c.scale(sign, open + 0.001);
    c.shadowColor = '#ff2135';
    c.shadowBlur = 12 * open;
    c.fillStyle = ivory;
    c.fill(eye);
    c.shadowBlur = 0;
    c.clip(eye);
    disc(c, 0, 0, 6.5, '#4f001d');
    disc(c, 0, 0, 5.2, '#fc3447');
    disc(c, 0, 0, 3.6, '#780620');
    disc(c, 0, 0, 2.6, '#ff7a53');
    disc(c, 0, 0, 1.45, INK);
    c.restore();
  }
  // Pale blossoms at the bottom edge, two butterflies in the backlight.
  for (let i = 0; i < 48; i++) {
    const x = Math.sin(i * 7.27) * 300;
    const y = 320 - Math.abs(x) * 0.28 + Math.cos(i * 1.6) * 29 - 19 * q;
    c.save();
    c.translate(x, y);
    c.rotate(i);
    c.scale(0.38 + (i % 8) * 0.12, 0.38 + (i % 8) * 0.12);
    for (let k = 0; k < 5; k++) {
      c.rotate(TAU / 5);
      disc(c, 7, 0, 4.7, i % 3 ? ivory : '#b8a4a4');
    }
    disc(c, 0, 0, 3, '#aa5c33');
    c.restore();
  }
  butterfly(c, 149 - q * 40, 54 - q * 91 + Math.sin(q * 6) * 14, 0.95, q);
  butterfly(c, -144 + q * 37, 99 - q * 82, 0.65, q + 0.29);
  c.restore();
  // Fade the finished panel together, keeping the moon behind the ink.
  if (exposure < 1) {
    c.save();
    c.globalAlpha = 1 - exposure;
    c.fillStyle = INK;
    c.fillRect(0, 0, w, h);
    c.restore();
  }
}
