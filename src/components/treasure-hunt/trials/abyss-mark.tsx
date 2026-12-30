import { useRef, useState, type PointerEvent } from 'react';
import type { TrialProps } from '../trial-dialog';

const POINTS = Array.from({ length: 5 }, (_, i) => ({
  x: 50 + 36 * Math.sin((i * 2 * Math.PI) / 5),
  y: 50 - 36 * Math.cos((i * 2 * Math.PI) / 5),
}));

interface Pencil {
  id: number;
  first: number;
  last: number;
  drawing: boolean;
}

/** A five-pointed star. One continuous stroke, separate taps and the keyboard all draw it. */
export function AbyssMark({ say, win, solved }: TrialProps) {
  const [path, setPath] = useState<number[]>([]);
  // Pointer events can land several points before React renders again.
  const drawn = useRef<number[]>([]);
  const surface = useRef<HTMLDivElement>(null);
  const line = useRef<SVGLineElement>(null);
  const pencil = useRef<Pencil | null>(null);

  function press(i: number) {
    if (solved || drawn.current.length === 6) return;
    if (i !== (drawn.current.length * 2) % 5) {
      drawn.current = [];
      say('The mark broke. Begin again at 1.');
    } else {
      drawn.current = [...drawn.current, i];
      if (drawn.current.length === 6) win('The Abyss opens. Next stop, the lagoon.');
      else say('Path so far ' + drawn.current.map((n) => n + 1).join(' → '));
    }
    setPath(drawn.current);
  }

  function nearest(e: PointerEvent) {
    const box = surface.current!.getBoundingClientRect();
    const reach = Math.max(23, box.width * 0.087);
    return POINTS.findIndex(
      ({ x, y }) =>
        Math.hypot(
          box.left + (x * box.width) / 100 - e.clientX,
          box.top + (y * box.height) / 100 - e.clientY,
        ) <= reach,
    );
  }

  function follow(e: PointerEvent) {
    const stroke = pencil.current;
    if (!stroke || stroke.id !== e.pointerId || solved) return;
    const i = nearest(e);
    if (!stroke.drawing && i !== stroke.first) {
      surface.current!.setPointerCapture(e.pointerId);
      stroke.drawing = true;
      press(stroke.first);
    }
    if (stroke.drawing && i >= 0 && i !== stroke.last) {
      stroke.last = i;
      press(i);
    }
    const from = POINTS[drawn.current.at(-1) ?? -1];
    if (!stroke.drawing || !from || !line.current) return lift();
    const box = surface.current!.getBoundingClientRect();
    const ends = {
      x1: from.x,
      y1: from.y,
      x2: (100 * (e.clientX - box.left)) / box.width,
      y2: (100 * (e.clientY - box.top)) / box.height,
    };
    for (const [name, value] of Object.entries(ends)) line.current.setAttribute(name, String(value));
    line.current.style.opacity = '1';
  }

  function lift() {
    if (line.current) line.current.style.opacity = '0';
  }
  const end = () => {
    pencil.current = null;
    lift();
  };

  return (
    <div
      className="mark-surface"
      ref={surface}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || solved) return;
        const first = nearest(e);
        if (first >= 0) pencil.current = { id: e.pointerId, first, last: first, drawing: false };
      }}
      onPointerMove={follow}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="50" cy="50" r="36" fill="none" stroke="#211f28" strokeWidth=".7" />
        <polyline
          stroke="#aa251a"
          strokeWidth="2.4"
          fill="none"
          points={path.map((i) => `${POINTS[i].x},${POINTS[i].y}`).join(' ')}
        />
        <line
          ref={line}
          stroke="#ad2731"
          strokeWidth="1.3"
          strokeDasharray="1.2 2.3"
          style={{ opacity: 0 }}
        />
      </svg>
      {POINTS.map(({ x, y }, i) => (
        <button
          type="button"
          key={i}
          className={path.includes(i) ? 'on' : undefined}
          style={{ left: `${x}%`, top: `${y}%` }}
          onClick={() => press(i)}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}
