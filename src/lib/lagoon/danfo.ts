import { BOAT_RATIO } from './physics';

/** The illustrated hull. The canvas, the ferry between projects and the first paint share it. */
export const BOAT_SRC = '/lagoon/img/danfo-boat.svg';

let image: HTMLImageElement | null = null;
let ready: Promise<void> | null = null;

export function loadBoat(): Promise<void> {
  if (!ready) {
    image = new Image();
    image.src = BOAT_SRC;
    ready = image.decode().catch(() => {});
  }
  return ready;
}

/** Rasterises the hull once per size, with the destination painted on its side. */
export function boatSprite(width: number, pixelRatio: number, route: string): HTMLCanvasElement | null {
  if (!image?.complete || !image.naturalWidth) return null;
  const sprite = document.createElement('canvas');
  const k = (width * pixelRatio) / 330;
  sprite.width = 330 * k;
  sprite.height = 330 * BOAT_RATIO * k;
  const x = sprite.getContext('2d')!;
  x.drawImage(image, 0, 0, sprite.width, sprite.height);
  x.scale(k, k);
  x.fillStyle = '#17130F';
  x.font = '800 10.5px Anybody';
  if ('fontStretch' in x) x.fontStretch = 'condensed';
  x.fillText(route, 40, 103, 90);
  return sprite;
}
