import { need } from '../dom';
import { clamp, ease, mix } from '../math';
import { still } from './motion';
import { onScrollFrame } from './scroll';

const STEPS = 240;

/**
 * Flies the notebook along one SVG path as the terminal scrolls in. Position, heading and the
 * revealed dots all use the same distance. The path is sampled once, shortly before it is visible.
 */
export function flyPlane(flight: SVGSVGElement): () => void {
  let stop = () => {};
  const watcher = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      stop = begin(flight);
    },
    { rootMargin: '60% 0px' },
  );
  watcher.observe(flight);
  return () => {
    watcher.disconnect();
    stop();
  };
}

function begin(flight: SVGSVGElement) {
  const route = need<SVGPathElement>('#paper-route', flight);
  const plane = need<SVGGElement>('#paper-plane', flight);
  const pen = need<SVGUseElement>('#paper-trail use', flight);
  const total = route.getTotalLength();
  const samples = Array.from({ length: STEPS + 1 }, (_, i) => {
    const at = (total * i) / STEPS;
    const { x, y } = route.getPointAtLength(at);
    const a = route.getPointAtLength(Math.max(0, at - 1));
    const b = route.getPointAtLength(Math.min(total, at + 1));
    return { x, y, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  });
  pen.setAttribute('stroke-dasharray', `${total} ${total}`);
  let top = 0;
  let last = -1;
  return onScrollFrame({
    measure() {
      top = flight.getBoundingClientRect().top;
    },
    update() {
      const p = still.get() ? 1 : ease(clamp((innerHeight - top) / (innerHeight * 0.57)));
      if (p === last) return;
      last = p;
      const i = p * STEPS;
      const a = samples[Math.floor(i)];
      const b = samples[Math.ceil(i)];
      const q = i % 1;
      const angle = a.angle + (((b.angle - a.angle + 540) % 360) - 180) * q - samples[STEPS].angle;
      const scale = 0.3 + 0.27 * p + 0.43 * clamp((p - 0.74) / 0.26);
      plane.setAttribute(
        'transform',
        `translate(${mix(a.x, b.x, q)} ${mix(a.y, b.y, q)}) rotate(${angle}) scale(${scale})`,
      );
      pen.setAttribute('stroke-dashoffset', String(total * (1 - p)));
    },
  });
}
