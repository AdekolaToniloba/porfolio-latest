'use client';

import { soundOn, toggleSound } from '@/lib/audio/sound';
import { still, toggleMotion } from '@/lib/motion/motion';
import { useStore } from '@/lib/store';

export function SoundToggle() {
  const on = useStore(soundOn);
  return (
    <button
      type="button"
      className="sfx-toggle"
      aria-label="Sound effects"
      aria-pressed={on}
      title={on ? 'Mute sound effects' : 'Enable sound effects'}
      onClick={toggleSound}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor" />
        <path d="M16 9q3 3 0 6m3-9q6 6 0 12" />
        <path d="M16 10l5 5m-5 0 5-5" />
      </svg>
    </button>
  );
}

export function MotionToggle() {
  const paused = useStore(still);
  const label = paused ? 'Play animation' : 'Pause animation';
  return (
    <button
      type="button"
      className={paused ? 'pause paused' : 'pause'}
      aria-label={label}
      title={label}
      onClick={toggleMotion}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
        <path d="M6 3v18l15-9z" />
      </svg>
    </button>
  );
}
