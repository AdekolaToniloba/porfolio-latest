import { createStore } from '../store';
import { storage } from '../storage';

const SOUND_KEY = 'lagoon-sound';
const VOLUME = 0.68;

export const soundOn = createStore(true);

/**
 * Clips are short, level-matched cuts. A cue is a recording, a playback rate and an optional
 * length in seconds, so several small discoveries can share one download.
 */
const cues = {
  ring: ['ring'],
  snail: ['pickup'],
  dawn: ['don'],
  laugh: ['laugh'],
  shanks: ['haki'],
  horns: ['kaido'],
  room: ['room'],
  dome: ['room', 0.83, 0.94],
  emerge: ['quake', 1.36, 0.72],
  skybell: ['dial'],
  quake: ['quake'],
  drums: ['drums'],
  luffy: ['sun'],
  buggy: ['don', 1.34],
  case: ['don', 1.35, 0.56],
  hat: ['sun', 1.15, 1.08],
  band: ['dial', 1.18, 0.9],
  wano: ['dial', 0.87, 1.5],
  forgotten: ['don', 0.66, 1.7],
  ice: ['quake', 1.45, 1.1],
  imu: ['haki', 0.68, 1.84],
  threads: ['quake', 1.12, 0.72],
  records: ['dial', 1.5, 0.58],
  elbaf: ['don', 0.77],
  seal: ['haki', 1.5, 1.18],
  lost: ['dial', 1.22, 0.6],
} satisfies Record<string, [file: string, rate?: number, seconds?: number]>;

export type Cue = keyof typeof cues;

let context: AudioContext | null = null;
let output: GainNode | null = null;
let generation = 0;
let stopCurrent: (() => void) | null = null;
let ringTimer: ReturnType<typeof setTimeout> | undefined;
const clips = new Map<string, Promise<AudioBuffer | null>>();

/** The mixer is created on the first gesture. Nothing is downloaded until a cue plays. */
function mixer(): AudioContext | null {
  if (!soundOn.get()) return null;
  try {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = VOLUME;
      output.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  } catch {
    return null;
  }
}

function loadClip(audio: AudioContext, file: string) {
  let clip = clips.get(file);
  if (!clip) {
    clip = fetch(`/lagoon/audio/${file}.mp3`)
      .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(response.status)))
      .then((bytes) => audio.decodeAudioData(bytes))
      .catch(() => {
        // A dropped connection should not silence this cue for good.
        clips.delete(file);
        return null;
      });
    clips.set(file, clip);
  }
  return clip;
}

function stop() {
  generation++;
  stopCurrent?.();
  stopCurrent = null;
}

export async function play(name: Cue) {
  if (!soundOn.get() || document.hidden) return;
  stop();
  const ticket = generation;
  const [file, rate = 1, limit] = cues[name] as [string, number?, number?];
  const audio = mixer();
  if (!audio || !output) return;
  const buffer = await loadClip(audio, file);
  if (!buffer || ticket !== generation || !soundOn.get() || document.hidden) return;
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const seconds = Math.min(limit ?? Infinity, buffer.duration / rate);
  const t = audio.currentTime;
  gain.gain.setValueAtTime(1, t + Math.max(0, seconds - 0.09));
  gain.gain.linearRampToValueAtTime(0, t + seconds);
  source.connect(gain).connect(output);
  source.start(t);
  source.stop(t + seconds);
  stopCurrent = () => source.stop();
}

/** A snail rings twice while a transfer is unconfirmed. */
export function ring() {
  stopRing();
  void play('ring');
  ringTimer = setTimeout(() => void play('ring'), 1710);
}

export function stopRing() {
  if (ringTimer === undefined) return;
  clearTimeout(ringTimer);
  ringTimer = undefined;
  stop();
}

export function silence() {
  stopRing();
  stop();
}

/** Two filtered saw pairs. No recording involved. */
export function honk() {
  const audio = mixer();
  if (!audio || !output) return;
  const t = audio.currentTime;
  for (const [at, len] of [
    [0, 0.13],
    [0.18, 0.3],
  ])
    for (const frequency of [392, 494]) {
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      const filter = audio.createBiquadFilter();
      tone.type = 'sawtooth';
      tone.frequency.value = frequency;
      filter.type = 'lowpass';
      filter.frequency.value = 1700;
      gain.gain.setValueAtTime(0, t + at);
      gain.gain.linearRampToValueAtTime(0.05, t + at + 0.015);
      gain.gain.setValueAtTime(0.05, t + at + len - 0.04);
      gain.gain.linearRampToValueAtTime(0, t + at + len);
      tone.connect(filter).connect(gain).connect(output);
      tone.start(t + at);
      tone.stop(t + at + len);
    }
}

export function toggleSound() {
  const on = !soundOn.get();
  soundOn.set(on);
  storage.set(SOUND_KEY, on ? 'on' : 'off');
  if (!on) silence();
  if (context && output) output.gain.setTargetAtTime(on ? VOLUME : 0, context.currentTime, 0.005);
}

if (typeof window !== 'undefined') {
  soundOn.set(storage.get(SOUND_KEY) !== 'off');
  // Browsers only allow sound after a gesture. Unlock on the first one.
  const unlock = () => {
    if (mixer()?.state !== 'running') return;
    removeEventListener('pointerdown', unlock, true);
    removeEventListener('keydown', unlock, true);
  };
  addEventListener('pointerdown', unlock, { capture: true, passive: true });
  addEventListener('keydown', unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence();
  });
  addEventListener('pagehide', silence);
}
