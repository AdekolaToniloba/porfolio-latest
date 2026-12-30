import { clamp as unit, mix as lerp } from '../math';

export const TAU = 2 * Math.PI;
export const INK = '#0d0917';

export function disc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string | CanvasGradient,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
// Build the fire from tapered ink strokes, slower at the base than at the tip.
function fire(c: CanvasRenderingContext2D, t: number, energy: number, front: boolean) {
  const count = front ? 12 : 20;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.52) * Math.PI) / count + (front ? 0 : Math.PI);
    const x = Math.cos(a) * 134,
      y = Math.sin(a) * 42;
    const seed = i * 18.475 + (front ? 8 : 0);
    const h =
      (front ? 35 : 77) * (1 + 0.39 * Math.sin(seed + t * 10) + 0.27 * Math.sin(seed * 3 + t * 17)) * energy;
    const curl = 11 * Math.sin(seed + t * 11);
    c.save();
    c.translate(x, y);
    c.rotate(0.28 * Math.cos(a));
    c.beginPath();
    c.moveTo(-14, 1);
    c.bezierCurveTo(-22, -h * 0.37, 12 + curl, -h * 0.48, curl * 1.35, -h);
    c.bezierCurveTo(27 + curl, -h * 0.47, 1, -h * 0.34, 15, 2);
    c.strokeStyle = '#e44055';
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = INK;
    c.fill();
    c.restore();
  }
}
/** The Abyss circle: rings and a star seen in perspective, with fire behind and in front. */
export function paintSigil(
  c: CanvasRenderingContext2D,
  t: number,
  draw: number,
  energy: number,
  paintBoat: () => void,
) {
  c.save();
  c.globalAlpha *= unit(draw * 5);
  const glow = c.createRadialGradient(0, 0, 26, 0, 0, 220);
  glow.addColorStop(0, '#fb2c57cc');
  glow.addColorStop(0.6, '#9e15357a');
  glow.addColorStop(1, '#90184400');
  c.save();
  c.scale(1, 0.58);
  disc(c, 0, 0, 220, glow);
  c.restore();
  if (energy > 0.02) fire(c, t, energy, false);
  c.save();
  c.scale(1, 0.34);
  disc(c, 0, 0, 142, INK);
  c.rotate(t * 0.36);
  c.lineCap = 'round';
  c.strokeStyle = '#ff5975';
  for (const r of [145, 125, 109]) {
    c.lineWidth = r === 125 ? 7 : 3;
    c.setLineDash(r === 125 ? [3, 10] : []);
    c.beginPath();
    c.arc(0, 0, r, -Math.PI / 2, TAU * draw - Math.PI / 2);
    c.stroke();
  }
  c.setLineDash([]);
  c.beginPath();
  const point = (i: number): [number, number] => [
    108 * Math.sin((i * TAU * 2) / 5),
    -108 * Math.cos((i * TAU * 2) / 5),
  ];
  c.moveTo(...point(0));
  for (let i = 1; i <= 5; i++) {
    const a = point(i - 1),
      b = point(i),
      p = unit(5 * draw - i + 1);
    c.lineTo(lerp(a[0], b[0], p), lerp(a[1], b[1], p));
  }
  c.strokeStyle = '#ffc6ad';
  c.lineWidth = 5;
  c.stroke();
  c.restore();
  c.restore();
  paintBoat();
  c.save();
  c.globalAlpha *= unit(draw * 5);
  if (energy > 0.02) fire(c, t, energy, true);
  for (let j = 0; j < 38; j++) {
    const age = (t * (0.55 + (j % 5) * 0.1) + j * 0.381) % 1;
    const x = 150 * Math.sin(j * 4.1) + 13 * Math.sin(7 * t + j);
    const y = -age * (100 + (j % 8) * 19);
    c.save();
    c.translate(x, y);
    c.rotate(j + age * 4);
    c.scale(energy * (1 - age), energy * (1 - age));
    c.fillStyle = j % 3 === 0 ? '#ff675e' : INK;
    c.fillRect(-3, -7, 6, 14);
    c.restore();
  }
  c.restore();
}
