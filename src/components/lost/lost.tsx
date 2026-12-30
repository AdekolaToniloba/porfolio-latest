'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { MotionToggle, SoundToggle } from '@/components/ui/controls';
import { Mark } from '@/components/ui/icons';
import { play } from '@/lib/audio/sound';
import { loadFont, need } from '@/lib/dom';
import { handoff, readHandoff, rememberDetour } from '@/lib/hunt/detour';
import { clampHour, forcedHour, lagosHour } from '@/lib/lagoon/clock';
import { loadBoat } from '@/lib/lagoon/danfo';
import { applyTheme } from '@/lib/lagoon/palette';
import { Scene } from '@/lib/lagoon/scene';
import { drawSky } from '@/lib/lagoon/sky';
import { still } from '@/lib/motion/motion';

const DIRECTIONS = [
  '“Turn left at the next wave.”',
  '“Why are there two Norths?”',
  '“We were in Yaba a minute ago.”',
  '“Who moved the island?”',
];
const SPINS = [458, 495, 389, 514];

function startSea(root: HTMLElement) {
  const palette = applyTheme(clampHour(forcedHour() ?? lagosHour()));
  const air = need<HTMLCanvasElement>('#air', root);
  const sea = new Scene(need<HTMLCanvasElement>('#sea', root), { horizon: 0.64, busX: 0.69, busScale: 0.76 });
  let t = 0;
  let last = 0;
  let frame = 0;
  let disposed = false;
  const tick = (ms: number) => {
    const dt = last ? Math.min(0.05, (ms - last) / 1000) : 0;
    t += dt;
    last = ms;
    sea.draw(t, dt, palette, 0.32 * innerWidth);
    if (!still.get() && !document.hidden) frame = requestAnimationFrame(tick);
  };
  const redraw = () => {
    if (disposed) return;
    cancelAnimationFrame(frame);
    last = 0;
    sea.resize();
    drawSky(air, palette, innerWidth * 0.27, sea.H * 0.29, palette.dark);
    tick(performance.now());
  };
  addEventListener('resize', redraw);
  document.addEventListener('visibilitychange', redraw);
  const off = still.subscribe(redraw);
  void Promise.all([loadBoat(), loadFont('800 10px Anybody')]).then(redraw);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    removeEventListener('resize', redraw);
    document.removeEventListener('visibilitychange', redraw);
    off();
  };
}

/** The 404. A swordsman gives directions, all of them wrong. */
export function Lost() {
  const root = useRef<HTMLElement>(null);
  const needles = useRef<SVGGElement>(null);
  const angle = useRef(0);
  const [turns, setTurns] = useState(0);
  const [toast, setToast] = useState(false);
  const [kept, setKept] = useState(true);
  const hash = useSyncExternalStore(
    () => () => {},
    () => location.hash,
    () => '',
  );

  useEffect(() => startSea(root.current!), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(false), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  function ask() {
    void play('lost');
    if (!turns) {
      setKept(rememberDetour());
      setToast(true);
    }
    const hand = needles.current!;
    const from = angle.current;
    angle.current += SPINS[turns % SPINS.length];
    hand.style.transform = `rotate(${angle.current}deg)`;
    if (!still.get())
      hand.animate([{ transform: `rotate(${from}deg)` }, { transform: hand.style.transform }], {
        duration: 790,
        easing: 'cubic-bezier(.18,.9,.26,1.08)',
      });
    setTurns(turns + 1);
  }

  // The homepage claims the rubbing from storage, or from the fragment where storage is blocked.
  const carried = readHandoff(hash);
  const way = (work: boolean) =>
    carried || !kept ? '/' + handoff({ ...carried, found: turns > 0, work }) : work ? '/#work' : '/';
  return (
    <main className="lost" ref={root}>
      <canvas id="air" aria-hidden="true" />
      <header className="nav">
        <a href={way(false)} className="mark" aria-label="Toni Adekola, home">
          <Mark />
        </a>
        <a href={way(true)} className="txt">
          Selected work
        </a>
        <SoundToggle />
        <MotionToggle />
      </header>
      <div className="wrong">
        {/* eslint-disable-next-line @next/next/no-img-element -- vector */}
        <img
          className="panel"
          src="/lagoon/img/wrong-turn.svg"
          width="1536"
          height="1024"
          alt="A crooked signpost points left for Yaba and right for Wano. A third arrow loops back on itself."
        />
        <section className="sbs" aria-labelledby="sbs-title">
          <h2 id="sbs-title">
            <span>SBS</span> Reader’s corner
          </h2>
          <p>
            <b>Reader</b> Toni, who wrote your router?
          </p>
          <p>
            <b>Toni</b> Zoro. I asked for a home route and he sent me a map of Yaba.
          </p>
          <p id="reply" role="status">
            {turns ? DIRECTIONS[(turns - 1) % DIRECTIONS.length] : '“Relax. I know a shortcut.”'}
          </p>
        </section>
        <button type="button" className="compass" aria-describedby="compass-note" onClick={ask}>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <defs>
              <g id="blade" stroke="#14162a" strokeWidth="2.4" strokeLinejoin="round">
                <path d="M96 79L99 14l6 9-1 56z" fill="#fffef3" />
                <path d="M97 82h6v22h-6z" fill="currentColor" />
                <path d="M89 79h22v5H89z" fill="#ffba17" />
                <path d="M97 88l6-3m-6 10 6-4" stroke="white" strokeWidth="1.4" />
              </g>
            </defs>
            <circle cx="100" cy="100" r="96" stroke="#121429" strokeWidth="4" fill="#ffba17" />
            <circle cx="100" cy="100" r="89" stroke="#121429" strokeWidth="2" fill="#fff7de" />
            <circle
              cx="100"
              cy="100"
              r="83"
              stroke="#121429"
              strokeDasharray="1.4 5.12"
              strokeWidth="6"
              fill="none"
            />
            <path d="M100 22l11 67 67 11-67 11-11 67-11-67-67-11 67-11z" fill="#bca87d" opacity=".5" />
            <g fontSize="18" fontFamily="Ink" textAnchor="middle" fill="#17182c">
              <text x="100" y="43">
                N
              </text>
              <text x="100" y="170">
                S
              </text>
              <text x="36" y="106">
                W
              </text>
              <text x="164" y="106">
                E
              </text>
            </g>
            <g className="needles" ref={needles}>
              <use href="#blade" transform="rotate(42,100,100)" color="#242342" />
              <use href="#blade" transform="rotate(149,100,100)" color="#31684a" />
              <use href="#blade" transform="rotate(290,100,100)" color="#a62e31" />
            </g>
            <circle cx="100" cy="100" r="9" stroke="#111528" strokeWidth="3" fill="#e74b31" />
          </svg>
          <span>Ask again</span>
        </button>
        <span id="compass-note" className="sr-text">
          The swordsman will give you new directions.
        </span>
      </div>
      <h1 aria-label="404, page not found">404</h1>
      <canvas id="sea" aria-hidden="true" />
      <div className={toast ? 'toast on' : 'toast'} role="status">
        {toast && 'Road to Laftel · The wrong way'}
      </div>
      <div className="rescue">
        <strong>Page not found</strong>
        <a className="btn" href={way(false)}>
          Back to shore
        </a>
      </div>
    </main>
  );
}
