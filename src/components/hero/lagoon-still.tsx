import { BOAT_SRC } from '@/lib/lagoon/danfo';
import { BOAT_ROW, ROWS, rowBaselines, waterY } from '@/lib/lagoon/waves';

const W = 1440;
const H = 900;

/**
 * The first frame of the lagoon as an SVG, drawn on the server with the same wave function. The
 * canvas replaces it once the renderer is ready.
 */
export function LagoonStill() {
  const rows = rowBaselines(H, 0.6);
  const paths = rows.map((_, i) => {
    const d = i / (ROWS - 1);
    const step = i < 4 ? 24 : 48;
    let path = '';
    for (let x = 0; x <= W; x += step) path += `${x ? 'L' : 'M'}${x} ${Math.round(waterY(x, i, 0, W, rows))}`;
    const deep = Math.round(63 * d * d);
    const haze = Math.round(38 * Math.pow(1 - d, 2.4));
    const base = `color-mix(in srgb,rgb(4 16 40) ${deep}%,var(--sea${i % 2 ? 'A' : 'B'}))`;
    return (
      <path
        key={i}
        d={`${path}V${H}H0Z`}
        style={{ fill: haze ? `color-mix(in srgb,var(--skyB) ${haze}%,${base})` : base }}
      />
    );
  });
  return (
    <div className="sea-still" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {paths.slice(0, BOAT_ROW + 1)}
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element -- a 4 KB vector shared with the canvas */}
      <img src={BOAT_SRC} alt="" width="330" height="190" />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {paths.slice(BOAT_ROW + 1)}
      </svg>
    </div>
  );
}
