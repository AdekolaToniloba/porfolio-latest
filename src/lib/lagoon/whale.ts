import { mixC, rgb, type Palette } from './palette';

/** Someone is still waiting at the end of the page. `up` runs from 0 (submerged) to 1. */
export function drawWhale(
  x: CanvasRenderingContext2D,
  palette: Palette,
  t: number,
  size: { width: number; height: number },
  surface: (x: number) => number,
  up: number,
) {
  const h = Math.min(size.height * 0.125, size.width * 0.24);
  const w = h * 2.3;
  const cx = size.width * (size.width < 821 ? 0.3 : 0.2);
  const y = surface(cx) + h * (1 - up) * 1.15 + 10;

  x.save();
  x.translate(cx, y);
  x.rotate(-0.05 + Math.sin(t * 0.8) * 0.02);
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.fillStyle = rgb(mixC([44, 58, 92], palette.seaA, 0.18));
  x.beginPath();
  x.moveTo(-w * 0.62, h * 0.4);
  x.bezierCurveTo(-w * 0.5, -h * 0.5, -w * 0.2, -h, w * 0.12, -h);
  x.bezierCurveTo(w * 0.44, -h, w * 0.52, -h * 0.6, w * 0.5, h * 0.4);
  x.fill();
  x.strokeStyle = 'rgba(214,222,240,.8)';
  x.lineWidth = h * 0.032;
  x.beginPath();
  for (const [a, b, c, d] of [
    [0.3, -0.93, 0.4, -0.62],
    [0.38, -0.9, 0.28, -0.66],
    [0.2, -0.96, 0.25, -0.74],
    [0.44, -0.72, 0.34, -0.5],
    [0.12, -0.97, 0.15, -0.82],
  ]) {
    x.moveTo(w * a, h * b);
    x.lineTo(w * c, h * d);
  }
  x.stroke();
  // A badly painted hat, kept clean for years.
  x.strokeStyle = '#F2CB57';
  x.lineWidth = h * 0.065;
  x.beginPath();
  x.moveTo(-w * 0.16, -h * 0.52);
  x.quadraticCurveTo(0, -h * 0.4, w * 0.17, -h * 0.55);
  x.moveTo(-w * 0.075, -h * 0.53);
  x.quadraticCurveTo(-w * 0.04, -h * 0.83, w * 0.03, -h * 0.76);
  x.quadraticCurveTo(w * 0.09, -h * 0.74, w * 0.085, -h * 0.54);
  x.stroke();
  x.strokeStyle = '#D7392C';
  x.lineWidth = h * 0.05;
  x.beginPath();
  x.moveTo(-w * 0.07, -h * 0.585);
  x.quadraticCurveTo(0, -h * 0.52, w * 0.08, -h * 0.6);
  x.stroke();
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(w * 0.3, -h * 0.3, h * 0.062, 0, 7);
  x.fill();
  x.fillStyle = '#10131f';
  x.beginPath();
  x.arc(w * 0.305, -h * 0.295, h * 0.036, 0, 7);
  x.fill();
  if (up > 0.9) {
    x.strokeStyle = 'rgba(255,255,255,.9)';
    x.lineWidth = h * 0.05;
    const s = (t * 0.55) % 1,
      k = Math.sin(s * Math.PI);
    x.beginPath();
    for (const d of [-1, 1]) {
      x.moveTo(-w * 0.02, -h * 1.04);
      x.quadraticCurveTo(
        -w * 0.02,
        -h * (1.04 + 0.3 * k),
        -w * 0.02 + d * w * 0.1 * k,
        -h * (1.02 + 0.2 * k),
      );
    }
    x.stroke();
  }
  x.restore();
}
