'use client';

import { useEffect, useRef, useState } from 'react';
import { wait } from '@/lib/dom';
import { still } from '@/lib/motion/motion';
import { flyPlane } from '@/lib/motion/paper-plane';

const FAILED = [
  'Reading forecast.ipynb',
  'Installing requirements',
  'Importing pandas',
  'ModuleNotFoundError: pandas',
];
const FIXED = [
  'Added pandas to requirements.txt',
  'Installed dependencies',
  'Starting forecast.predict',
  'POST /predict   200 OK',
];

/** Aether: a build that stalls on a missing package, and the line that says why. */
export function BuildConsole() {
  const [lines, setLines] = useState(FAILED);
  const [result, setResult] = useState<'failure' | 'running' | 'success'>('failure');
  const plane = useRef<SVGSVGElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const mounted = useRef(true);
  const broken = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const stop = flyPlane(plane.current!);
    return () => {
      mounted.current = false;
      stop();
    };
  }, []);

  async function run() {
    if (result === 'running') return;
    broken.current = !broken.current;
    const script = broken.current ? FAILED : FIXED;
    setResult('running');
    setLines([]);
    for (let i = 1; i <= script.length; i++) {
      if (!still.get()) await wait(360);
      if (!mounted.current) return;
      setLines(script.slice(0, i));
    }
    setResult(broken.current ? 'failure' : 'success');
  }

  useEffect(() => {
    if (result !== 'running' || still.get()) return;
    list.current?.lastElementChild?.animate(
      [
        { opacity: 0, translate: '0 4px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 190 },
    );
  }, [lines, result]);

  return (
    <div className="exhibit terminal" data-result={result}>
      <svg className="plane" viewBox="0 0 560 140" aria-hidden="true" ref={plane}>
        <defs>
          <path
            id="paper-route"
            d="M-38 93 C35 25 117 22 173 64 S273 95 265 55 C258 13 186 17 195 55 C206 109 334 124 431 67"
          />
          <mask id="paper-trail" maskUnits="userSpaceOnUse" x="-60" y="-30" width="680" height="200">
            <use href="#paper-route" fill="none" stroke="white" strokeWidth="7" strokeLinecap="round" />
          </mask>
        </defs>
        <use
          href="#paper-route"
          mask="url(#paper-trail)"
          stroke="#ffcf50"
          strokeLinecap="round"
          strokeWidth="3.5"
          strokeDasharray="3 10"
          fill="none"
        />
        <g id="paper-plane" transform="translate(431 67)">
          <path fill="#ffdb69" d="M-23 -21L124 -64L31 53L24 17L0 0Z" />
          <path fill="#f68742" d="M0 0L124 -64L24 17L31 53L1 12Z" />
          <path fill="#fff7db" d="M-23 -21L124 -64L0 0Z" />
        </g>
      </svg>
      <div className="console-top">
        <strong>forecast.ipynb</strong>
        <span>Demo</span>
      </div>
      <ol className="console-lines" ref={list}>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      <div className="console-base">
        <span role="status" id="build-state">
          {{ failure: 'Build failed', running: 'Connecting', success: 'API ready' }[result]}
        </span>
        <button type="button" id="run-sample" aria-disabled={result === 'running' || undefined} onClick={run}>
          {{ failure: 'Add pandas & retry', running: 'Building…', success: 'Replay failure' }[result]}
        </button>
      </div>
    </div>
  );
}
