import { tideEdge } from '@/lib/lagoon/waves';

/** The ink edge above a spread. `index` gives every boundary its own phase. */
export function Crossing({ index }: { index: number }) {
  let d = 'M0 100';
  for (let k = 0; k <= 200; k++) d += `L${k * 5} ${(100 * tideEdge(k / 200, index)).toFixed(1)}`;
  return (
    <div className="crossing" aria-hidden="true">
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path d={d + 'L1000 100Z'} />
      </svg>
    </div>
  );
}
