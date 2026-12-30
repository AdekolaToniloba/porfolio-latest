import { $$ } from '../dom';
import { clamp } from '../math';
import { BOAT_SRC } from '../lagoon/danfo';
import { tideEdge } from '../lagoon/waves';
import { still } from './motion';
import { onScrollFrame } from './scroll';

/**
 * One danfo travels between the projects. The hull and each ink edge share the same curve, so the
 * boat always sits on the drawn wave. Only the boundary nearest the middle of the screen has it.
 */
export function startFerry(): () => void {
  const strips = $$('.crossing');
  const boat = new Image();
  boat.src = BOAT_SRC;
  boat.alt = '';
  let boxes: DOMRect[] = [];

  const stop = onScrollFrame({
    measure() {
      boxes = strips.map((strip) => strip.getBoundingClientRect());
    },
    update() {
      const centre = innerHeight * 0.5;
      const distance = (box: DOMRect) => Math.abs(box.top + box.height / 2 - centre);
      let n = 0;
      boxes.forEach((box, i) => {
        if (distance(box) < distance(boxes[n])) n = i;
      });
      const box = boxes[n];
      // Zero width means the compact Index is showing and there are no boundaries to cross.
      if (!box?.width || box.top > innerHeight + 170 || box.bottom < 0) return;
      const delta = centre - box.top - box.height / 2;
      // Limit each crossing to its own stretch of scroll, even on a tall viewport.
      const neighbour = boxes[n + (delta < 0 ? -1 : 1)];
      const length = Math.min(
        innerHeight + box.height,
        neighbour ? Math.abs(neighbour.top - box.top) : Infinity,
      );
      const progress = still.get() ? 0.73 : clamp(0.5 + delta / length);
      const width = clamp(box.width * 0.103, 88, 171);
      const x = progress * (box.width + width * 2) - width;
      const left = tideEdge((x - width * 0.36) / box.width, n) * box.height;
      const right = tideEdge((x + width * 0.36) / box.width, n) * box.height;
      if (boat.parentElement !== strips[n]) strips[n].prepend(boat);
      boat.style.width = width + 'px';
      boat.style.transform = `translate3d(${x - width * 0.5}px,${(left + right) * 0.5 - width * 0.458}px,0) rotate(${Math.atan2(right - left, width * 0.72)}rad)`;
    },
  });
  return () => {
    stop();
    boat.remove();
  };
}
