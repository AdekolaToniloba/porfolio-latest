'use client';

import { useEffect, useRef, useState } from 'react';
import { wait } from '@/lib/dom';

const START = {
  running: false,
  heading: 'Ready to launch',
  stream: 'disconnected',
  received: 'nothing yet',
  log: ['Press Launch Deployment to replay a build.'],
};
type View = typeof START;

/** A message in the shape Aether's API sends. The log lines are samples. */
const say = (message: string) => (now: View) => ({
  received: JSON.stringify({ type: 'log', timestamp: new Date().toISOString(), severity: 'info', message }),
  log: [...now.log, message],
});

/** Aether's own status messages, with a connection that drops once. */
const STEPS: Array<[pause: number, change: (now: View) => Partial<View>]> = [
  [700, () => ({ heading: 'Uploading assets...' })],
  [700, () => ({ heading: 'Parsing notebook structure...' })],
  [600, () => ({ heading: 'Build in progress. Streaming logs...', stream: 'connecting' })],
  [900, () => ({ stream: 'connected' })],
  [1100, say('Fetching source')],
  [1100, say('pip install -r requirements.txt')],
  [3000, () => ({ stream: 'disconnected', received: 'connection lost, trying again in 3 seconds' })],
  [600, () => ({ stream: 'connecting' })],
  [700, () => ({ stream: 'connected' })],
  [1100, say('Pushing image')],
  [
    1500,
    () => ({
      stream: 'Complete: success',
      received: JSON.stringify({ type: 'complete', buildStatus: 'success' }),
    }),
  ],
  [0, () => ({ stream: 'disconnected' })],
];

/** Aether's build log, next to the messages that fill it. */
export function BuildDemo() {
  const [view, setView] = useState(START);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => void (mounted.current = false);
  }, []);

  async function run() {
    setView({ ...START, running: true, log: [] });
    for (const [pause, change] of STEPS) {
      setView((now) => ({ ...now, ...change(now) }));
      await wait(pause);
      if (!mounted.current) return;
    }
    setView((now) => ({ ...now, running: false }));
  }

  return (
    <div className="build" id="build">
      <p className="b-status" role="status">
        {view.heading}
      </p>
      <div className="b-term">
        <div className="b-top">
          <strong>Build logs</strong>
          <span className="b-stream" role="status">
            {view.stream}
          </span>
        </div>
        <div role="log" aria-label="Build log">
          <ol className="b-log">
            {view.log.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </div>
      </div>
      <p className="b-wire">
        <span>Last message received</span>
        <code>{view.received}</code>
      </p>
      <div className="b-acts">
        <button type="button" className="b-go" disabled={view.running} onClick={() => void run()}>
          Launch Deployment
        </button>
        <span>A simulated build with sample log lines.</span>
      </div>
    </div>
  );
}
