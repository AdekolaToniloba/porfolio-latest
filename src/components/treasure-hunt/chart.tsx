import { isAligned, stoneReady, STONES, type Voyage } from '@/lib/hunt/progress';

const RIPPLES = [
  [15, 123],
  [162, 40],
  [348, 185],
  [486, 98],
  [322, 26],
  [117, 112],
];

function Landscape() {
  return (
    <>
      <defs>
        <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5L5 0" stroke="#70532a" opacity=".38" strokeWidth=".9" />
        </pattern>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" stroke="#70532a" fill="none" opacity=".22" />
        </pattern>
      </defs>
      <rect width="520" height="218" fill="url(#grid)" />
      <path
        d="M-4 0H141L130 14L89 17 64 41 33 43 37 57 17 66 25 87 -3 102ZM518 105L496 109 479 140 459 151 463 176 435 182 432 201 382 218H520Z M-4 176L12 169 15 185 59 197 56 209 96 218H0Z"
        stroke="#62512f"
        strokeWidth="2"
        fill="url(#hatch)"
      />
      <path
        d="M16 109Q87 34 170 94T334 92T502 35M35 143Q88 91 173 143T380 133T510 127"
        stroke="#745537"
        strokeWidth="1.6"
        strokeDasharray="3 6"
        fill="none"
      />
      <g transform="translate(260 109)" stroke="#866d46" fill="none">
        <circle r="69" />
        <circle r="64" strokeWidth="4" strokeDasharray="1 5.7" />
        <circle r="47" />
        <path d="M0 -74L8 -9 77 0 8 9 0 74 -8 9 -77 0 -8 -9Z" fill="url(#hatch)" />
        <path d="M-47 -47L47 47M-47 47L47 -47" />
      </g>
      <g fill="#57432b" fontFamily="Marker" fontSize="13" textAnchor="middle">
        <text x="260" y="28">
          N
        </text>
        <text x="260" y="201">
          S
        </text>
        <text x="171" y="114">
          W
        </text>
        <text x="349" y="114">
          E
        </text>
      </g>
      {RIPPLES.map(([x, y]) => (
        <path
          key={x}
          d={`M${x} ${y}q6 6 12 0t12 0t12 0m-33 7q6 6 12 0t12 0`}
          fill="none"
          stroke="#8c7045"
          strokeWidth="1.5"
        />
      ))}
    </>
  );
}

const CARVINGS = [
  'M0 4V0H6L3 4M9 1h9l-3 3M22 1l3 3 5-4',
  'M0 0l4 4 3-4m4 0v4h6V0m4 4h8V0',
  'M0 1h12M3 2v3m6-3v2m5-2h7m3-2v4h6',
  'M0 1l6 3M9 0v4m4 0l3-4 4 4m2-2h8',
];

function Poneglyph({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 62 49" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path fill="var(--stone)" d="M4 10L19 2L59 6L55 41L42 47L5 43Z" />
        <path fill="#201010" fillOpacity=".42" d="M42 47L45 13L59 6L55 41Z" />
        <path d="M5 10L45 13L59 6" fill="none" />
        <path d="M5 10L19 2L59 6L45 13Z" fill="#fff" fillOpacity=".26" />
      </g>
      <g transform="translate(9 15) rotate(4)" fill="none" stroke="var(--carve)" strokeWidth="1.8">
        {[0, 1, 2, 3].map((line) => (
          <path key={line} transform={`translate(0 ${line * 6})`} d={CARVINGS[(index + line) % 4]} />
        ))}
      </g>
    </svg>
  );
}

/** Four stones, four bearings. Each recovered stone draws its line toward the crossing. */
export function Chart({
  voyage,
  onTurn,
  onLand,
}: {
  voyage: Voyage;
  onTurn: (stone: number) => void;
  onLand: () => void;
}) {
  return (
    <div id="chart">
      <svg id="atlas" viewBox="0 0 520 218" aria-hidden="true">
        <Landscape />
        {STONES.map(({ label, x, y }, i) => {
          if (!stoneReady(voyage, i)) return null;
          const angle = Math.atan2(109 - y, 260 - x) + (voyage.rot[i] * Math.PI) / 2;
          const reach = Math.hypot(109 - y, 260 - x);
          return (
            <path
              key={label}
              d={`M${x} ${y}l${Math.cos(angle) * reach} ${Math.sin(angle) * reach}`}
              stroke="#ae241e"
              fill="none"
              strokeWidth="3.5"
            />
          );
        })}
      </svg>
      <div id="stones">
        {STONES.map(({ label, ids, x, y }, i) => {
          const count = ids.filter((id) => voyage.got.includes(id)).length;
          const ready = stoneReady(voyage, i);
          const aligned = ready && !voyage.rot[i];
          return (
            <button
              type="button"
              key={label}
              className={[ready && 'solid', aligned && 'fixed'].filter(Boolean).join(' ')}
              style={{ left: `${x / 5.2}%`, top: `${y / 2.18}%` }}
              disabled={!ready || voyage.ending !== ''}
              aria-label={
                `${label} ${count}/${ids.length} Road Poneglyph` +
                (ready ? (aligned ? '. Aligned.' : '. Rotate a quarter turn.') : '')
              }
              onClick={() => onTurn(i)}
            >
              <Poneglyph index={i} />
              <small>
                {label} {aligned ? '✓' : `${count}/${ids.length}`}
              </small>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        id="arrival"
        hidden={!isAligned(voyage) || voyage.ending !== ''}
        aria-label="Steer to the crossing"
        onClick={onLand}
      >
        ×
      </button>
    </div>
  );
}

export function bearing(voyage: Voyage) {
  if (voyage.ending) return 'Laftel reached. Your print is ready.';
  if (isAligned(voyage)) return 'Four routes cross. Touch the X to land.';
  const full = STONES.filter((_, i) => stoneReady(voyage, i)).length;
  return full
    ? `${full} of 4 Road Poneglyphs. Turn each red stone until its line meets the compass centre.`
    : 'Each complete set of rubbings reveals a Road Poneglyph.';
}
