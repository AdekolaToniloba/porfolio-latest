import { isWide, need, $$ } from '../dom';
import { mixC, rgb } from '../lagoon/palette';
import { clamp, mix } from '../math';
import { still } from './motion';

type Point = [x: number, y: number];

const NOSE: Point = [200, -66];
const strip = (left: number, right: number): Point[] => [
  [left, -130],
  [right, -130],
  [right, 130],
  [left, 130],
];
const PAGE: Point[][] = [
  strip(50, 100),
  [
    [0, -130],
    [50, -130],
    [50, 130],
    [0, 130],
  ],
  strip(-50, 0),
  strip(-100, -50),
];
const DART: Point[][] = [
  [NOSE, NOSE, [-150, -118], [-62, -26]],
  [NOSE, NOSE, [-62, -26], [-50, 66]],
  [NOSE, NOSE, [-50, 66], [-74, -4]],
  [NOSE, NOSE, [-74, -4], [-186, 44]],
];
const WHITE = [255, 255, 255];
const FOLDED = [[226, 234, 246], [120, 146, 196], [176, 196, 230], WHITE];

const easeInOut = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);

/** A notebook page folds into a plane and leaves as its section scrolls past. */
export function foldNotebook(section: HTMLElement): () => void {
  const facets = $$<SVGPolygonElement>('polygon', section);
  const plane = need<SVGGElement>('.pl', section);
  const canvas = need<SVGSVGElement>('svg', section);
  const ruled = need<SVGGElement>('.ruled', section);
  const edge = need<SVGPathElement>('.edge', section);
  const before = need('.f-a', section);
  const after = need('.f-b', section);
  let shown = 0;
  let elapsed = 0;
  let previous = 0;
  let frame = 0;
  let visible = false;
  let span = 0;

  function draw(dt: number) {
    const box = section.getBoundingClientRect();
    // With reduced motion the section has no travel, even when a visitor presses play.
    const travel = box.height - innerHeight;
    const quiet = still.get() || travel < 1;
    const target = quiet ? 0.5 : clamp(-box.top / travel);
    shown += (target - shown) * (quiet || !dt ? 1 : 0.14);
    const fold = easeInOut(clamp((shown - 0.08) / 0.42));
    const fly = clamp((shown - 0.5) / 0.5) ** 1.7;
    const bob = quiet ? 0 : Math.sin(elapsed * 1.6) * 7 * (1 - fly);
    facets.forEach((facet, i) => {
      // Outer edges fold a little before the inner ones.
      const k = easeInOut(clamp(fold * 1.35 - (i === 1 || i === 2 ? 0.35 : 0)));
      facet.setAttribute(
        'points',
        PAGE[i]
          .map(([x, y], j) => `${mix(x, DART[i][j][0], k).toFixed(1)},${mix(y, DART[i][j][1], k).toFixed(1)}`)
          .join(' '),
      );
      facet.style.fill = rgb(mixC(WHITE, FOLDED[i], k));
      facet.style.stroke = rgb(mixC([206, 216, 232], [23, 19, 15], clamp(k * 3)));
    });
    ruled.style.opacity = String(clamp(1 - fold * 4));
    edge.style.opacity = fold > 0.004 ? '0' : '1';
    const wide = isWide();
    const x = fly * span * (wide ? 1.35 : 1.1);
    const y = bob - fly * 250 + Math.sin(fly * 3.1) * 90;
    const angle = -5 * (1 - fold) - fly * 14;
    const scale = (wide ? 1.15 : 1.5) * (1 - fly * 0.25);
    plane.setAttribute(
      'transform',
      `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(3)})`,
    );
    before.style.opacity = quiet ? '1' : String(clamp(1 - (shown - 0.3) * 5));
    after.style.opacity = quiet ? '1' : String(clamp((shown - 0.66) * 6));
  }

  const tick = (ms: number) => {
    const dt = previous ? Math.min(0.05, (ms - previous) / 1000) : 0;
    previous = ms;
    elapsed += dt;
    draw(dt);
    frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    cancelAnimationFrame(frame);
    previous = 0;
    // Short screens reserve separate rows for the filenames outside the SVG.
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    span = 600 * Math.max(1, aspect / (1200 / 520)) + 260;
    draw(0);
    if (visible && !still.get() && !document.hidden) frame = requestAnimationFrame(tick);
  };
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  watcher.observe(section);
  addEventListener('resize', wake);
  document.addEventListener('visibilitychange', wake);
  const off = still.subscribe(wake);
  wake();
  return () => {
    cancelAnimationFrame(frame);
    watcher.disconnect();
    removeEventListener('resize', wake);
    document.removeEventListener('visibilitychange', wake);
    off();
  };
}
