'use client';

import '@/styles/hunt.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SoundToggle } from '@/components/ui/controls';
import { Modal } from '@/components/ui/modal';
import { honk, play, silence } from '@/lib/audio/sound';
import { drawEdition, EDITIONS, prepareInk } from '@/lib/hunt/editions';
import { spread, updateVoyage } from '@/lib/hunt/hunt';
import type { Emperor } from '@/lib/hunt/progress';
import { still } from '@/lib/motion/motion';

/** How long the scratches have to be held. */
const HOLD = 3000;

function announce(emperor: Emperor) {
  silence();
  if (emperor === 'buggy') honk();
  void play(emperor === 'blackbeard' ? 'laugh' : emperor);
}

/** The final chapter. Three endings, and a fourth behind the scratches in the corner. */
export default function SpreadDialog({ emperor }: { emperor: Emperor }) {
  const [active, setActive] = useState(emperor);
  const [holding, setHolding] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLCanvasElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { name, title, story } = EDITIONS[active];

  const present = useCallback((who: Emperor) => {
    announce(who);
    if (!still.get())
      sheet.current?.animate(
        [
          { opacity: 0.2, transform: 'scale(1.06)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 560, easing: 'cubic-bezier(.15,.75,.25,1)' },
      );
  }, []);

  useEffect(() => {
    let current = true;
    void prepareInk().then(() => {
      if (!current || !sheet.current) return;
      drawEdition(sheet.current, emperor);
      setDrawn(true);
      present(emperor);
    });
    return () => {
      current = false;
      silence();
    };
  }, [emperor, present]);

  const release = useCallback(() => {
    clearTimeout(hold.current);
    hold.current = undefined;
    setHolding(false);
  }, []);
  useEffect(() => {
    addEventListener('blur', release);
    return () => {
      removeEventListener('blur', release);
      clearTimeout(hold.current);
    };
  }, [release]);

  function split() {
    release();
    if (!sheet.current || !dialog.current) return;
    silence();
    void play('shanks');
    updateVoyage((v) => (v.ending ? { ...v, scar: true } : v));
    const tear = document.createElement('div');
    tear.className = 'sky-rift';
    tear.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 2; i++) {
      const half = document.createElement('canvas');
      half.width = 1440;
      half.height = 900;
      half.getContext('2d')!.drawImage(sheet.current, 0, 0, 1440, 900);
      tear.append(half);
    }
    dialog.current.append(tear);
    again.current?.focus();
    setActive('shanks');
    drawEdition(sheet.current, 'shanks');
    setTimeout(() => tear.remove(), still.get() ? 450 : 1700);
  }

  function begin() {
    // Disabled buttons still receive pointer events.
    if (!drawn || hold.current !== undefined) return;
    setHolding(true);
    hold.current = setTimeout(split, HOLD);
  }

  function save() {
    sheet.current?.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `laftel-${active}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    });
  }

  return (
    <Modal
      id="spread"
      aria-labelledby="last-title"
      data-emperor={active}
      open
      dialogRef={dialog}
      onClose={() => spread.set(null)}
    >
      <div className="edition">
        <header>
          <span>Road to Laftel &nbsp; / &nbsp; Final chapter</span>
          <SoundToggle />
          <form method="dialog">
            <button className="txt">Close</button>
          </form>
        </header>
        <h2 className="sr-text" id="last-title">
          {name} · {title}
        </h2>
        <div className="sheet">
          <canvas
            id="print"
            role="img"
            width="2880"
            height="1800"
            aria-label={`${title} — ${name}. ${story}`}
            ref={sheet}
          />
          {active !== 'shanks' && (
            <button
              type="button"
              id="scar"
              disabled={!drawn}
              className={holding ? 'holding' : undefined}
              aria-label="Three scratches. Hold for three seconds."
              title="Hold for three seconds"
              onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                begin();
              }}
              onPointerUp={release}
              onPointerCancel={release}
              onLostPointerCapture={release}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                if (!e.repeat) begin();
              }}
              onKeyUp={(e) => (e.key === 'Enter' || e.key === ' ') && release()}
              onBlur={release}
            >
              <svg viewBox="0 0 90 50" aria-hidden="true">
                <path d="M4 8L46 44L28 23ZM22 4L62 44L49 25ZM44 3L83 39L64 16Z" />
              </svg>
            </button>
          )}
        </div>
        <footer>
          <p id="verdict" aria-live="polite">
            {name} · {story}
          </p>
          <button type="button" id="again" ref={again} disabled={!drawn} onClick={() => present(active)}>
            Replay
          </button>
          <button type="button" id="poster" disabled={!drawn} onClick={save}>
            Save print
          </button>
        </footer>
      </div>
    </Modal>
  );
}
