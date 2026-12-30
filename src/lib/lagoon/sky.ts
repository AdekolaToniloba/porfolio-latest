import { rgb, type Palette } from './palette';

/**
 * The sky behind the lettering: halo, stars and long banks of cloud. It is redrawn only when the
 * light or the viewport changes. `gulls` are painted in on pages without the animated flock.
 */
export function drawSky(
  canvas: HTMLCanvasElement,
  palette: Palette,
  lightX: number,
  lightY: number,
  gulls = false,
) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    dpr = Math.min(2, devicePixelRatio || 1);
  if (!w || !h) return;
  const night = palette.dark;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const x = canvas.getContext('2d')!;
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, w, h);
  const glow = x.createRadialGradient(lightX, lightY, 0, lightX, lightY, Math.min(w * 0.44, h * 0.61));
  glow.addColorStop(0, night ? '#aedefb4a' : '#fff4a997');
  glow.addColorStop(0.5, night ? '#aaddff0e' : '#ffec9d36');
  glow.addColorStop(1, '#ffe7a000');
  x.fillStyle = glow;
  x.fillRect(0, 0, w, h * 0.65);
  let seed = 1057;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (night) {
    for (let i = 0; i < w * 0.13; i++) {
      const u = w * rnd(),
        v = h * 0.58 * rnd(),
        r = 0.4 + rnd() * 0.95;
      x.fillStyle = 'rgba(255,254,215,' + (0.28 + rnd() * 0.7) + ')';
      x.beginPath();
      x.arc(u, v, r, 0, Math.PI * 2);
      x.fill();
      if (i % 13 === 0) {
        x.fillRect(u - 3.5, v - 0.4, 7, 0.8);
        x.fillRect(u - 0.4, v - 3.5, 0.8, 7);
      }
    }
  }
  // Long banks of clouds, lit at their upper edges.
  for (const [u, v, len] of [
    [-0.07, 0.392, 0.31],
    [0.41, 0.36, 0.22],
    [0.87, 0.296, 0.32],
    [0.54, 0.13, 0.12],
    [0.1, 0.478, 0.32],
    [0.71, 0.465, 0.42],
  ]) {
    x.save();
    x.translate(u * w, v * h);
    x.scale(w * len, Math.min(w * 0.225, h * 0.52) * len);
    x.globalAlpha = night ? 0.1 : 0.64;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0.22, -0.04);
    x.quadraticCurveTo(0.245, -0.136, 0.332, -0.104);
    x.bezierCurveTo(0.355, -0.26, 0.432, -0.34, 0.497, -0.28);
    x.bezierCurveTo(0.53, -0.42, 0.659, -0.31, 0.66, -0.135);
    x.quadraticCurveTo(0.728, -0.19, 0.78, -0.057);
    x.lineTo(1, -0.006);
    x.lineTo(0.54, 0.035);
    x.lineTo(0.57, 0.06);
    x.lineTo(0.126, 0.072);
    x.lineTo(0.31, 0.01);
    x.closePath();
    x.fillStyle = night ? '#c6d7f2' : '#fff5d8';
    x.fill();
    x.globalAlpha = night ? 0.32 : 0.52;
    x.fillStyle = rgb(palette.skyB);
    x.beginPath();
    x.moveTo(0.07, 0.026);
    x.lineTo(0.42, -0.04);
    x.quadraticCurveTo(0.48, -0.23, 0.57, -0.11);
    x.lineTo(0.88, 0.006);
    x.fill();
    x.fillRect(0.55, 0.101, 0.33, 0.012);
    x.fillRect(0.31, 0.136, 0.34, 0.014);
    x.restore();
  }
  if (!gulls) return;
  // Gulls are positioned above the title, with a wide gap for the copy.
  x.fillStyle = night ? '#f6dcb5' : '#302443';
  for (const [u, v, s, r] of [
    [0.5, 0.235, 1, -0.23],
    [0.465, 0.261, 0.62, 0.1],
    [0.529, 0.198, 0.44, -0.1],
  ]) {
    x.save();
    x.translate(w < 750 ? w * (u - 0.35) : u * w, w < 750 ? h * (v + 0.13) : v * h);
    const size = Math.min(2, w / 880 + 0.32) * s;
    x.scale(size, size);
    x.rotate(r);
    x.beginPath();
    x.moveTo(-12, -4);
    x.quadraticCurveTo(-4, -5, 0, 0);
    x.quadraticCurveTo(6, -6, 13, -4);
    x.quadraticCurveTo(5, -4, 0, 3);
    x.quadraticCurveTo(-7, -4, -12, -4);
    x.fill();
    x.restore();
  }
}
