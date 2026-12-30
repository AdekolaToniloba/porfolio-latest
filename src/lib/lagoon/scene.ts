import { mix } from '../math';
import { boatSprite } from './danfo';
import { mixC, rgb, type Palette } from './palette';
import { approach, boatWidth, float, hopStep, type Pose } from './physics';
import { PIXEL_RATIO, type Quality } from './quality';
import { BOAT_ROW, ROWS, rowBaselines, waterY, type Ripple } from './waves';
import { drawWhale } from './whale';

export interface SceneOptions {
  /** Where the water starts, as a fraction of the canvas height. */
  horizon: number;
  /** Horizontal target of the boat, as a fraction of the width. */
  busX: number;
  busRow?: number;
  busScale?: number;
  route?: string;
}

/** Replaces the boat's ordinary drawing while it crosses the Abyss. */
export type Transit = (scene: Scene, t: number, palette: Palette) => void;

/**
 * The lagoon. One canvas scene, used in the hero, at the contact section, on the 404 and inside
 * the final prints. It knows nothing about React or the page around it.
 */
export class Scene {
  readonly canvas: HTMLCanvasElement;
  readonly x: CanvasRenderingContext2D;
  readonly options: SceneOptions;
  W = 0;
  H = 0;
  pixelRatio = 1;
  horizonY = 0;
  rows: number[] = [];
  busX: number;
  busW = 0;
  hop = 0;
  hopV = 0;
  beat = 0;
  joy = 0;
  whale = 0;
  quality: Quality = 0;
  pose: Pose | null = null;
  transit: Transit | null = null;
  private ripples: Ripple[] = [];
  private sprite: HTMLCanvasElement | null = null;

  constructor(canvas: HTMLCanvasElement, options: SceneOptions) {
    this.canvas = canvas;
    this.x = canvas.getContext('2d')!;
    this.options = options;
    this.busX = options.busX;
    this.resize();
  }

  resize(width?: number, height?: number) {
    const box = this.canvas.getBoundingClientRect();
    const W = width ?? box.width;
    const H = height ?? box.height;
    if (!W) return;
    this.W = W;
    this.H = H;
    this.pixelRatio = width ? 2 : Math.min(PIXEL_RATIO[this.quality], devicePixelRatio || 1);
    this.canvas.width = W * this.pixelRatio;
    this.canvas.height = H * this.pixelRatio;
    this.horizonY = H * this.options.horizon;
    this.rows = rowBaselines(H, this.options.horizon);
    this.busW = boatWidth(W, H, this.options.busScale);
    this.sprite = null;
  }

  splash(x: number, y: number, force = 1) {
    if (this.ripples.length > 7) this.ripples.shift();
    this.ripples.push({ x, y, age: 0, force });
  }

  calm() {
    this.ripples = [];
  }

  y(x: number, row: number, t: number) {
    return waterY(x, row, t, this.W, this.rows, this.ripples, this.joy);
  }

  draw(t: number, dt: number, palette: Palette, sunX?: number) {
    const { x, W, H } = this;
    if (!W) return;
    this.sprite ??= boatSprite(this.busW, this.pixelRatio, this.options.route ?? 'YABA   •   WANO');
    for (const r of this.ripples) r.age += dt;
    this.ripples = this.ripples.filter((r) => r.age < 3);
    [this.hop, this.hopV] = hopStep(this.hop, this.hopV, dt);
    this.busX = approach(this.busX, this.options.busX, 2.65, dt);
    x.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    x.clearRect(0, 0, W, H);

    const step = Math.max(9, W / 130) * (this.quality === 2 ? 1.6 : 1);
    const boatRow = this.options.busRow ?? BOAT_ROW;
    for (let i = 0; i < ROWS; i++) {
      const d = i / (ROWS - 1);
      const base = i % 2 ? palette.seaA : palette.seaB;
      const colour = mixC(mixC(base, [4, 16, 40], 0.63 * d * d), palette.skyB, 0.38 * Math.pow(1 - d, 2.4));
      const points: number[] = [];
      for (let px = -step * 2; px <= W + step * 3; px += step) points.push(px, this.y(px, i, t));
      this.fillRow(points, step, rgb(colour));
      if (this.quality < 2 || i % 2 === 0) this.drawCurrents(i, d, t, rgb(mixC(colour, palette.glit, 0.56)));
      if (sunX != null) this.drawReflection(points, i, d, t, sunX, rgb(palette.glit));
      if (i === 7 && this.whale > 0.01)
        drawWhale(x, palette, t, { width: W, height: H }, (px) => this.y(px, i, t), this.whale);
      if (i === boatRow && this.sprite) {
        this.pose = float((px) => this.y(px, i, t), this.busX * W, this.busW, this.hopV);
        if (this.transit) this.transit(this, t, palette);
        else this.drawBoat(t, palette);
      }
    }
  }

  private fillRow(points: number[], step: number, colour: string) {
    const { x, W, H } = this;
    x.beginPath();
    x.moveTo(points[0], points[1]);
    for (let j = 2; j < points.length - 2; j += 2)
      x.quadraticCurveTo(
        points[j],
        points[j + 1],
        (points[j] + points[j + 2]) / 2,
        (points[j + 1] + points[j + 3]) / 2,
      );
    x.lineTo(W + step * 2, H + 2);
    x.lineTo(-step * 2, H + 2);
    x.closePath();
    x.fillStyle = colour;
    x.fill();
  }

  /**
   * Surface currents run along the same curves as the swell. Foreground streaks travel faster,
   * with a second, shorter wake behind each crest.
   */
  private drawCurrents(i: number, d: number, t: number, colour: string) {
    const { x, W } = this;
    const spacing = mix(114, 236, d);
    const drift = (i * 137.53 + t * mix(15, 65, d)) % spacing;
    const offset = 2.5 + d * 7;
    const at = (px: number) => this.y(px, i, t) + offset;
    x.lineCap = 'round';
    x.lineWidth = mix(1.05, 2.9, d);
    x.strokeStyle = colour;
    x.beginPath();
    for (let u = drift - spacing; u < W; u += spacing) {
      const swell = 0.5 + 0.5 * Math.sin(u * 0.017 + i * 17 + t * 0.65);
      const len = (9 + 29 * d) * (0.42 + swell);
      x.moveTo(u, at(u));
      x.lineTo(u + len * 0.5, at(u + len * 0.5));
      x.lineTo(u + len, at(u + len));
      if (swell > 0.36) {
        x.moveTo(u - 11, at(u - 11));
        x.lineTo(u - 6, at(u - 6));
      }
    }
    x.stroke();
  }

  /** The specular path stays with the sun or moon and widens toward the viewer. */
  private drawReflection(points: number[], i: number, d: number, t: number, sunX: number, colour: string) {
    const { x, W } = this;
    const reach = mix(26, W * 0.17, d);
    const drop = mix(3, 13, d);
    x.beginPath();
    x.lineCap = 'round';
    x.lineWidth = mix(1.1, 4.5, d);
    for (let j = 0; j < points.length - 2; j += 2) {
      const off = Math.abs(points[j] - sunX) / reach;
      if (off > 1) continue;
      const s =
        Math.sin(points[j] * mix(0.09, 0.024, d) + i * 9 + t * 1.3) +
        Math.sin(points[j] * mix(0.05, 0.013, d) - t * 0.8 + i * 4);
      if (s > 0.25 + off * 1.3) {
        x.moveTo(points[j], points[j + 1] + drop);
        x.lineTo(points[j + 2], points[j + 3] + drop);
      }
    }
    x.globalAlpha = 0.96 - d * 0.47;
    x.strokeStyle = colour;
    x.stroke();
    x.globalAlpha = 1;
  }

  /** Normal sailing and the Abyss crossing share the same hull and night lighting. */
  drawBoat(t: number, palette: Palette, pose = this.pose, light = 1) {
    const { x, sprite } = this;
    if (!pose || !sprite) return;
    const { bx, w, h, y0, y1, ang } = pose;
    if (light > 0) this.drawWake(bx, (y0 + y1) / 2, w, t, palette, light);
    x.save();
    x.translate(bx, (y0 + y1) / 2 + h * 0.216 - this.hop);
    x.rotate(ang);
    const night = palette.dark ? 0.88 * light : 0;
    if (night > 0.05) {
      const beam = x.createLinearGradient(w * 0.4, 0, w * 1.7, 0);
      beam.addColorStop(0, `rgba(255,236,170,${0.55 * night})`);
      beam.addColorStop(1, 'rgba(255,236,170,0)');
      x.fillStyle = beam;
      x.beginPath();
      x.moveTo(w * 0.4, -h * 0.39);
      x.lineTo(w * 1.7, -h * 0.62);
      x.lineTo(w * 1.7, h * 0.1);
      x.lineTo(w * 0.4, -h * 0.33);
      x.fill();
    }
    if (this.joy > 0.01) this.drawSteam(w, h, t);
    x.scale(1 + 0.2 * this.beat, 1 - 0.2 * this.beat + 0.16 * this.joy * (1 - this.beat));
    x.drawImage(sprite, -w / 2, -h, w, h);
    if (night > 0.1) {
      x.fillStyle = `rgba(255,205,104,${0.13 * night})`;
      for (const offset of [0.105, 0.267, 0.61])
        x.fillRect(w * (offset - 0.5), -h * 0.7, w * 0.134, h * 0.18);
    }
    x.restore();
  }

  private drawWake(bx: number, y: number, w: number, t: number, palette: Palette, strength: number) {
    const { x } = this;
    x.save();
    x.lineCap = 'round';
    x.strokeStyle = rgb(mixC(palette.glit, [255, 255, 255], 0.65));
    for (let i = 0; i < 22; i++) {
      const q = (i * 0.379 + t * 0.33) % 1;
      const left = bx - w * (0.36 + q * 0.53);
      const py = y + w * (0.018 + 0.053 * Math.sin(i * 12.7)) + Math.sin(i + t) * 2.6;
      x.lineWidth = ((i % 3) + 1) * 0.92;
      x.globalAlpha = 0.88 * (1 - q) * strength;
      x.beginPath();
      x.moveTo(left, py);
      x.lineTo(left - w * (0.1 + 0.045 * Math.sin(i * 15)) * q, py - 1);
      x.stroke();
    }
    x.restore();
  }

  /** White cloud that trails off the bus when the drums start. */
  private drawSteam(w: number, h: number, t: number) {
    const { x, joy } = this;
    x.fillStyle = `rgba(255,255,255,${0.95 * joy})`;
    x.beginPath();
    for (let i = 0; i < 11; i++) {
      const a = i / 10;
      const px = -w * (0.36 + a * 0.62);
      const py = -h * (0.72 + 0.3 * Math.sin(a * 5 + t * 5));
      const r = w * (0.085 - 0.05 * a) * joy;
      x.moveTo(px + r, py);
      x.arc(px, py, r, 0, 7);
    }
    x.fill();
  }
}
