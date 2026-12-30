'use client';

import '@/styles/hunt.css';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { Modal } from '@/components/ui/modal';
import { play } from '@/lib/audio/sound';
import { crossAbyss, discover, trial, voyage, type TrialId } from '@/lib/hunt/hunt';
import { expandRoom, reassemble } from '@/lib/hunt/room-field';
import { still } from '@/lib/motion/motion';
import { AbyssMark } from './trials/abyss-mark';
import { AdamTree } from './trials/adam-tree';
import { Birdcage } from './trials/birdcage';
import { GoldenBell } from './trials/golden-bell';
import { OperatingRoom } from './trials/operating-room';
import { Satellites } from './trials/satellites';

export interface TrialProps {
  /** The line under the board. */
  say: (message: string) => void;
  win: (message: string) => void;
  solved: boolean;
}

const TRIALS: Record<
  TrialId,
  { chapter: string; title: string; rule: string; Board: ComponentType<TrialProps> }
> = {
  skybell: {
    chapter: '10,000 metres up',
    title: 'A sound for Cricket',
    rule: 'Three clouds carry the echo. Strike the bell three times to send it down to the blue sea.',
    Board: GoldenBell,
  },
  room: {
    chapter: 'Selected work',
    title: 'Operating theatre',
    rule: 'Law split the GigSecure homepage. Pick two pieces to swap them. Rebuild the screen, starting with the logo at the top left.',
    Board: OperatingRoom,
  },
  threads: {
    chapter: 'Dressrosa',
    title: 'Cut the Birdcage',
    rule: 'Free the danfo. Cut the outermost strings in pairs, left first. A wrong cut pulls them tight again.',
    Board: Birdcage,
  },
  records: {
    chapter: 'Egghead',
    title: 'Sync the satellites',
    rule: 'Six minds share a memory. Each tap switches that satellite and the next one. Light all six. York loops back to Shaka.',
    Board: Satellites,
  },
  elbaf: {
    chapter: 'Elbaf',
    title: 'Treasure Tree Adam',
    rule: 'Find a path from the roots to the crown. Only the next fork on a connected branch will grow.',
    Board: AdamTree,
  },
  seal: {
    chapter: 'The Holy Knights',
    title: 'Draw the Abyss',
    rule: 'Start at 1. Skip a point each time, moving clockwise. Close the star to travel back to the top.',
    Board: AbyssMark,
  },
};

/** One frame for six puzzles. None of them needs a timer or a sound to be solved. */
export default function TrialDialog({ id }: { id: TrialId }) {
  const { chapter, title, rule, Board } = TRIALS[id];
  const dialog = useRef<HTMLDialogElement>(null);
  const skipping = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [message, setMessage] = useState('');
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (id === 'room') expandRoom();
    return () => {
      clearTimeout(timer.current);
      if (id === 'room') reassemble();
    };
  }, [id]);

  function win(text: string) {
    if (solved) return;
    setSolved(true);
    setMessage(text);
    if (voyage.get().got.includes(id)) void play(id);
    else void discover(id);
    if (id === 'room') reassemble();
    const quiet = still.get();
    const pause = id === 'seal' ? (quiet ? 0 : 420) : id === 'room' ? 900 : quiet ? 2300 : 2000;
    timer.current = setTimeout(() => dialog.current?.close(), pause);
  }

  function leave() {
    dialog.current?.querySelector('.inkburst')?.remove();
    trial.set(null);
    if (id === 'seal' && (solved || skipping.current)) crossAbyss({ skip: skipping.current });
  }

  return (
    <Modal
      className={solved ? 'folio-pop solved' : 'folio-pop'}
      id="trial"
      data-scene={id}
      aria-labelledby="trial-title"
      open
      dialogRef={dialog}
      onClose={leave}
    >
      <form method="dialog">
        <button className="txt">Close</button>
      </form>
      <small id="chapter">{chapter}</small>
      <h2 id="trial-title">{title}</h2>
      <p id="rule">{rule}</p>
      <div id="board" className={id} inert={solved}>
        <Board say={setMessage} win={win} solved={solved} />
      </div>
      <p id="result" role="status">
        {message}
      </p>
      {id === 'seal' && (
        <button
          type="button"
          id="skip-seal"
          className="txt"
          onClick={() => {
            skipping.current = true;
            dialog.current?.close();
          }}
        >
          Go to the top without solving
        </button>
      )}
    </Modal>
  );
}
