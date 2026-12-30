'use client';

import '@/styles/hunt.css';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { ROOF } from '@/components/hero/roof-controls';
import { SoundToggle } from '@/components/ui/controls';
import { Modal } from '@/components/ui/modal';
import { track } from '@/lib/analytics/track';
import { play, type Cue } from '@/lib/audio/sound';
import { $, wait } from '@/lib/dom';
import { LOG } from '@/lib/hunt/catalogue';
import { handoff } from '@/lib/hunt/detour';
import {
  freshStart,
  inspectRoof,
  logHint,
  logOpen,
  resetVoyage,
  soundHorn,
  spread,
  stamp,
  unsavedVoyage,
  updateVoyage,
  voyage as store,
} from '@/lib/hunt/hunt';
import {
  hinted,
  HUNT_IDS,
  isAligned,
  isComplete,
  landed,
  revealed,
  STONES,
  turned,
  unseen,
  type HuntId,
  type Voyage,
} from '@/lib/hunt/progress';
import { jump } from '@/lib/navigation';
import { useStore } from '@/lib/store';
import { bearing, Chart } from './chart';

interface Question {
  title: string;
  copy: string;
  action: string;
  accept: () => void;
}

function hintCost(v: Voyage) {
  if (v.all) return 'Open book · All hints revealed';
  const used = v.clues.length;
  if (used)
    return `${used} ${used === 1 ? 'hint' : 'hints'} used${unseen(v).length ? ' · Reveal all changes your ending.' : ''}`;
  return isComplete(v) ? 'No hints used.' : 'Hints are optional. Using one changes your ending.';
}

/** The ship's log. Only what the visitor has found or asked for is written into the page. */
export default function LogDialog() {
  const router = useRouter();
  const voyage = useStore(store);
  const hint = useStore(logHint);
  const dialog = useRef<HTMLDialogElement>(null);
  const fold = useRef<HTMLDetailsElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const latest = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const replays = useRef(0);
  const [selected, setSelected] = useState<HuntId | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);

  const complete = isComplete(voyage);
  const remaining = unseen(voyage);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      logHint.set('');
    };
  }, []);
  useEffect(
    () =>
      freshStart.on(() => {
        replays.current++;
        setSelected(null);
      }),
    [],
  );
  useEffect(() => {
    if (complete) dialog.current?.scrollTo({ top: 0 });
  }, [complete]);

  function randomHint() {
    const id = remaining[Math.floor(Math.random() * remaining.length)];
    if (!id) return;
    flushSync(() => {
      updateVoyage((v) => hinted(v, id));
      setSelected(id);
    });
    latest.current?.querySelector('button')?.focus();
  }

  function revealAll() {
    flushSync(() => {
      updateVoyage(revealed);
      setSelected(null);
    });
    list.current?.querySelector<HTMLElement>('.tip')?.focus();
  }

  function land() {
    if (!isAligned(voyage)) return;
    updateVoyage(landed);
    const { ending } = store.get();
    track('hunt_completed');
    if (ending) spread.set(ending);
  }

  /** Follows a clue to the place it talks about. */
  function seek(id: HuntId) {
    if (STONES[0].ids.includes(id)) {
      fold.current!.open = true;
      const target = $(id === 'drums' ? '.horn' : `[data-spot=${id}]`, fold.current!);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'center' });
      logHint.set(LOG[id].clue);
      return;
    }
    const { href } = LOG[id];
    dialog.current?.close();
    if (id === 'lost') {
      const cargo = unsavedVoyage();
      return location.assign(cargo ? href + handoff({ voyage: cargo }) : href);
    }
    if (href.startsWith('/')) return router.push(href);
    if (!$('#home')) return router.push('/' + href);
    if (href === '#top' || href === '#work') {
      jump(href, true);
      if (href === '#top') $(id === 'quake' ? '#horn' : '#orb')?.focus({ preventScroll: true });
      return;
    }
    const target = $(href);
    if (id === 'snail' && target) target.tabIndex = -1;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center' });
  }

  async function replay(id: HuntId) {
    const mine = ++replays.current;
    if (id === 'snail') {
      void play('ring');
      await wait(1630);
      if (!alive.current || spread.get() || mine !== replays.current) return;
    }
    void play(id as Cue);
    void stamp(id);
  }

  const tip = (id: HuntId) => (
    <button type="button" className="tip" onClick={() => seek(id)}>
      {LOG[id].clue} &nbsp;→
    </button>
  );

  return (
    <>
      <Modal
        id="log"
        aria-labelledby="log-t"
        open
        dismissible
        dialogRef={dialog}
        onClose={() => logOpen.set(false)}
      >
        <div className="log-in">
          <header>
            <h2 id="log-t">Road to Laftel</h2>
            <SoundToggle />
            <button type="button" className="txt" id="log-x" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </header>
          <p className="log-p">
            {complete
              ? 'All 19 rubbings recovered.'
              : `${voyage.got.length} of 19 found. Look for hidden interactions around the portfolio.`}
          </p>
          <Chart
            voyage={voyage}
            onTurn={(i) => {
              updateVoyage((v) => turned(v, i));
              if (!store.get().rot[i]) void play('records');
            }}
            onLand={land}
          />
          <p id="bearing" role="status">
            {bearing(voyage)}
          </p>
          <div id="help" hidden={!remaining.length}>
            <button type="button" id="one" onClick={randomHint}>
              Random hint
            </button>
            <button
              type="button"
              id="all"
              onClick={() =>
                setQuestion({
                  title: 'Open the whole log?',
                  copy: 'Every remaining hint will be visible. This locks the open-book ending for this voyage. You still have to find each rubbing.',
                  action: 'Reveal all hints',
                  accept: revealAll,
                })
              }
            >
              Reveal all hints
            </button>
          </div>
          <p id="hint-cost">{hintCost(voyage)}</p>
          {selected && !voyage.got.includes(selected) && (
            <div id="latest" ref={latest}>
              {tip(selected)}
            </div>
          )}
          {voyage.ending && (
            <div className="log-end">
              <button type="button" id="replay" onClick={() => voyage.ending && spread.set(voyage.ending)}>
                Open the final spread
              </button>
              {voyage.scar && (
                <button type="button" id="red-replay" onClick={() => spread.set('shanks')}>
                  Red hair
                </button>
              )}
            </div>
          )}
          <details id="bus-fold" ref={fold}>
            <summary>Inspect the danfo</summary>
            <div className="inspection">
              <div className="inspect-bus">
                {/* eslint-disable-next-line @next/next/no-img-element -- vector */}
                <img
                  src="/lagoon/img/danfo.svg"
                  alt="The danfo up close. Try its horn and look at the luggage."
                  width="330"
                  height="190"
                />
                <button type="button" aria-label="Honk the horn" className="horn" onClick={soundHorn} />
                {ROOF.map(({ id, label }) => (
                  <button
                    type="button"
                    key={id}
                    data-spot={id}
                    aria-label={label}
                    onClick={() => void inspectRoof(id)}
                  />
                ))}
              </div>
              <p className="hint" role="status">
                {hint}
              </p>
            </div>
          </details>
          <ul aria-label="Ship’s log" ref={list}>
            {HUNT_IDS.map((id, i) => {
              const got = voyage.got.includes(id);
              const clue = !got && voyage.clues.includes(id);
              return (
                <li key={id} className={got ? 'got' : clue ? undefined : 'secret'}>
                  <div>
                    <em>{String(i + 1).padStart(2, '0')}</em>
                    {got && (
                      <>
                        <span>
                          <b>{LOG[id].title}</b>
                          {LOG[id].text}
                        </span>
                        <button
                          type="button"
                          className="listen"
                          aria-label={`Replay ${LOG[id].title}`}
                          onClick={() => void replay(id)}
                        >
                          ▶
                        </button>
                      </>
                    )}
                    {clue && tip(id)}
                    {!got && !clue && (
                      <span
                        className="redacted"
                        style={{ '--length': `${54 + ((i * 17) % 42)}%` } as CSSProperties}
                      >
                        Undiscovered
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="txt"
            id="fresh"
            onClick={() =>
              setQuestion({
                title: 'Start again?',
                copy: 'This resets all discoveries, hint history and prints for the current voyage. Your other portfolio settings stay as they are.',
                action: 'Start again',
                accept: () => {
                  resetVoyage();
                  dialog.current?.scrollTo({ top: 0 });
                },
              })
            }
          >
            Start a new voyage
          </button>
        </div>
      </Modal>
      {question && <Confirm {...question} onClose={() => setQuestion(null)} />}
    </>
  );
}

function Confirm({ title, copy, action, accept, onClose }: Question & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <Modal
      className="folio-pop"
      id="caution"
      aria-labelledby="confirm-title"
      open
      dialogRef={dialog}
      onClose={onClose}
    >
      <h2 id="confirm-title">{title}</h2>
      <p>{copy}</p>
      <form method="dialog">
        {/* The safe answer gets the focus. */}
        <button value="cancel">Cancel</button>
        <button
          type="button"
          value="accept"
          onClick={() => {
            dialog.current?.close();
            accept();
          }}
        >
          {action}
        </button>
      </form>
    </Modal>
  );
}
