'use client';

import { useEffect, useRef, useState } from 'react';
import { loadFont } from '@/lib/dom';
import { loadBoat } from '@/lib/lagoon/danfo';
import { paletteAt } from '@/lib/lagoon/palette';
import { Scene } from '@/lib/lagoon/scene';

/* The small experiments inside the articles. */

const SUNSET = paletteAt(18.5);

class BoatSketch {
  guides = true;
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private scene: Scene;
  private t = 2.2;
  private last = 0;
  private frame = 0;
  private visible = false;
  private ready = false;
  private teardown = new AbortController();
  private watcher: IntersectionObserver;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new Scene(canvas, { horizon: 0.32, busX: 0.46, busScale: 1.5 });
    this.watcher = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.restart();
    });
    this.watcher.observe(canvas);
    const { signal } = this.teardown;
    addEventListener(
      'resize',
      () => {
        this.scene.resize();
        this.draw();
      },
      { signal },
    );
    document.addEventListener('visibilitychange', () => this.restart(), { signal });
    void Promise.all([loadBoat(), loadFont('800 10px Anybody')]).then(() => {
      if (signal.aborted) return;
      this.ready = true;
      this.restart();
    });
  }

  dispose() {
    this.ready = this.visible = false;
    cancelAnimationFrame(this.frame);
    this.watcher.disconnect();
    this.teardown.abort();
  }

  steer(fraction: number) {
    this.scene.busX = this.scene.options.busX = fraction;
    this.draw();
  }

  makeWave() {
    const { scene } = this;
    if (this.paused) scene.calm();
    scene.splash(scene.busX * scene.W + 0.3 * scene.busW, scene.rows[10], 1.25);
    this.draw(this.paused ? 0.045 : 0);
  }

  restart() {
    cancelAnimationFrame(this.frame);
    this.last = 0;
    this.step(performance.now());
  }

  private step = (ms: number) => {
    const dt = this.last ? Math.min(0.05, (ms - this.last) / 1000) : 0;
    this.last = ms;
    this.t += dt;
    this.draw(dt);
    if (this.ready && this.visible && !this.paused && !document.hidden)
      this.frame = requestAnimationFrame(this.step);
  };

  draw(dt = 0) {
    if (!this.ready) return;
    const { scene } = this;
    scene.draw(this.t, dt, SUNSET, scene.W * 0.78);
    if (!this.guides || !scene.pose) return;
    const { bx, w, y0, y1 } = scene.pose;
    const { x } = scene;
    const ends = [
      [bx - 0.3 * w, y0],
      [bx + 0.3 * w, y1],
    ];
    x.save();
    x.lineWidth = 2;
    x.strokeStyle = '#fff';
    x.setLineDash([5, 4]);
    x.beginPath();
    for (const [px, py] of ends) x.lineTo(px, py);
    x.stroke();
    x.setLineDash([]);
    for (const [px, py] of ends) {
      x.beginPath();
      x.arc(px, py, 6, 0, Math.PI * 2);
      x.fillStyle = '#d61f16';
      x.fill();
      x.stroke();
    }
    x.restore();
  }
}

export function SeaLab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sketch = useRef<BoatSketch>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const boat = (sketch.current = new BoatSketch(canvas.current!));
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      boat.paused = query.matches;
      setPaused(query.matches);
      boat.restart();
    };
    sync();
    query.addEventListener('change', sync);
    return () => {
      query.removeEventListener('change', sync);
      boat.dispose();
    };
  }, []);

  return (
    <figure className="lab sea-lab">
      <canvas
        id="demo"
        role="img"
        aria-label="Yellow bus floating on the waves with markers under its front and rear"
        ref={canvas}
      />
      <div className="controls">
        <button
          type="button"
          onClick={() => {
            const boat = sketch.current;
            if (!boat) return;
            boat.paused = !paused;
            setPaused(!paused);
            boat.restart();
          }}
        >
          {paused ? 'Play' : 'Pause'}
        </button>
        <button type="button" onClick={() => sketch.current?.makeWave()}>
          Make a wave
        </button>
        <label>
          <input
            type="checkbox"
            defaultChecked
            onChange={(e) => {
              if (!sketch.current) return;
              sketch.current.guides = e.target.checked;
              sketch.current.draw();
            }}
          />{' '}
          Show points
        </label>
        <label>
          Position{' '}
          <input
            type="range"
            min="22"
            max="78"
            defaultValue="46"
            onChange={(e) => sketch.current?.steer(+e.target.value / 100)}
          />
        </label>
      </div>
      <figcaption>Fig. 01 &nbsp; / &nbsp; Pause the water and slide the bus over a crest.</figcaption>
    </figure>
  );
}

const DRAFT_KEY = 'lagoon-rider-sample';
const UNAVAILABLE = 'Storage is unavailable. This answer only lasts until the next reload.';
const PAY = ['Per delivery', 'Weekly'];

/** Uses localStorage directly, because losing it is part of the lesson. */
export function DraftLab() {
  const [answer, setAnswer] = useState('');
  const [remember, setRemember] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let text = 'No saved answer on this device.';
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null') as {
        version?: number;
        answer?: string;
      } | null;
      if (saved?.version === 1 && saved.answer && PAY.includes(saved.answer)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the draft only exists in the browser
        setAnswer(saved.answer);
        text = `Restored from this device. ${saved.answer}.`;
      }
    } catch {
      text = UNAVAILABLE;
    }
    setMessage(text);
  }, []);

  function save(next: string, keep: boolean) {
    try {
      if (!keep) {
        localStorage.removeItem(DRAFT_KEY);
        setMessage('Saving is off. Reload to lose the current answer.');
      } else if (next) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 1, answer: next }));
        setMessage('Draft saved. Try reloading.');
      } else setMessage('Choose an answer to save a draft.');
    } catch {
      setMessage(UNAVAILABLE);
    }
  }

  return (
    <figure className="lab" id="draft-demo">
      <fieldset>
        <legend>How does this rider get paid?</legend>
        {PAY.map((option) => (
          <label key={option}>
            <input
              autoComplete="off"
              name="pay"
              type="radio"
              value={option}
              checked={answer === option}
              onChange={() => {
                setAnswer(option);
                save(option, remember);
              }}
            />{' '}
            {option}
          </label>
        ))}
      </fieldset>
      <label>
        <input
          type="checkbox"
          autoComplete="off"
          checked={remember}
          onChange={(e) => {
            setRemember(e.target.checked);
            save(answer, e.target.checked);
          }}
        />{' '}
        Keep a draft on this device
      </label>
      <div className="controls">
        <button
          type="button"
          onClick={() => {
            location.hash = 'draft-demo';
            location.reload();
          }}
        >
          Reload page
        </button>
        <button
          type="button"
          onClick={() => {
            setAnswer('');
            try {
              localStorage.removeItem(DRAFT_KEY);
              setMessage('Draft cleared.');
            } catch {
              setMessage(UNAVAILABLE);
            }
          }}
        >
          Clear draft
        </button>
      </div>
      <p role="status">{message}</p>
    </figure>
  );
}

export function SocketLab() {
  const [online, setOnline] = useState(true);
  const [done, setDone] = useState(false);
  const [touched, setTouched] = useState(false);
  const step = done ? 'Deployed' : 'Installing';
  const [seen, setSeen] = useState(step);
  const act = (change: () => void) => () => {
    setTouched(true);
    change();
  };
  return (
    <figure className="lab" id="socket-demo">
      <div className="lanes">
        <div>
          <small>Server</small>
          <b id="server">{step}</b>
        </div>
        <div>
          <small>Browser</small>
          <b id="browser">{online ? step : `Last seen ${seen.toLowerCase()}`}</b>
        </div>
      </div>
      <div className="controls">
        <button
          type="button"
          onClick={act(() => {
            setSeen(step);
            setOnline(!online);
          })}
        >
          {online ? 'Disconnect' : 'Reconnect'}
        </button>
        <button type="button" disabled={done} onClick={act(() => setDone(true))}>
          Finish build
        </button>
        <button
          type="button"
          onClick={act(() => {
            setOnline(true);
            setDone(false);
          })}
        >
          Reset
        </button>
      </div>
      <p role="status">
        {!touched
          ? 'Connected. Showing the latest build state.'
          : online
            ? `Connected. Latest state is ${step.toLowerCase()}.`
            : `Viewer offline. Server ${step.toLowerCase()}. The browser is waiting for a fresh update.`}
      </p>
      <figcaption>Fig. 01 &nbsp; / &nbsp; A simulated connection. No notebook is deployed.</figcaption>
    </figure>
  );
}

const VERSIONS = [
  { name: 'Version A', text: 'Transfer failed. Try again.' },
  { name: 'Version B', text: 'Still checking your ₦5,000 transfer. Please wait before sending again.' },
];

export function CopyLab() {
  const [version, setVersion] = useState(VERSIONS[1]);
  return (
    <figure className="lab" id="copy-demo">
      <div className="controls">
        {VERSIONS.map((v) => (
          <button type="button" key={v.name} aria-pressed={v === version} onClick={() => setVersion(v)}>
            {v.name}
          </button>
        ))}
      </div>
      <blockquote>
        <span role="status">{version.text}</span>
      </blockquote>
      <figcaption>A copy exercise using a fictional transfer.</figcaption>
    </figure>
  );
}
