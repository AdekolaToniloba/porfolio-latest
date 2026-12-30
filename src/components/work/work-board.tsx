'use client';

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { TransitionLink } from '@/components/navigation/transition-link';
import { Arrow } from '@/components/ui/icons';
import { projects, type Project, type ProjectId } from '@/data/projects';
import { site } from '@/data/site';
import { freshStart, openTrial, roomOffered } from '@/lib/hunt/hunt';
import { startFerry } from '@/lib/motion/ferry';
import { still } from '@/lib/motion/motion';
import { requestScrollFrame } from '@/lib/motion/scroll';
import { useStore } from '@/lib/store';
import { selected as chosen, setWaves, waves } from '@/lib/work-layout';
import { Crossing } from './crossing';

const NARROW = '(max-width:820px)';
const useNarrow = () =>
  useSyncExternalStore(
    (notify) => {
      const query = matchMedia(NARROW);
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => matchMedia(NARROW).matches,
    () => false,
  );

function ActionLink({ href, children, ...rest }: { href: string; children: ReactNode; className?: string }) {
  return href.startsWith('/') ? (
    <TransitionLink href={href} {...rest}>
      {children}
    </TransitionLink>
  ) : (
    <a href={href} target="_blank" rel="noopener" {...rest}>
      {children}
    </a>
  );
}

function Art({ project, inert, shots }: { project: Project; inert: boolean; shots: ReactNode }) {
  const { href, label } = project.art;
  const props = { className: 'art', id: `art-${project.id}`, 'aria-label': label, inert };
  return href.startsWith('/') ? (
    <TransitionLink href={href} {...props}>
      {shots}
    </TransitionLink>
  ) : (
    <a href={href} target="_blank" rel="noopener" {...props}>
      {shots}
    </a>
  );
}

/** Anybody's small letters are nearly as tall as its capitals, so without this the name reads as Primoo. */
const PrimOO = () => (
  <span>
    P<span className="low">rim</span>OO
  </span>
);

/** Selected work, in its two layouts. Project links stay in the document in both. */
export function WorkBoard({ exhibits, shots }: Record<'exhibits' | 'shots', Record<ProjectId, ReactNode>>) {
  const flowing = useStore(waves);
  const room = useStore(roomOffered);
  const narrow = useNarrow();
  const expanded = flowing || narrow;
  const selected = useStore(chosen);
  const board = useRef<HTMLDivElement>(null);
  const swaps = useRef(0);

  useEffect(startFerry, []);
  // A new visit starts at the first project. Going back restores the bookmarked one.
  useEffect(() => () => chosen.set(chosen.initial), []);
  useEffect(requestScrollFrame, [flowing]);
  useEffect(() => freshStart.on(() => void (swaps.current = 0)), []);

  function arrange(on: boolean) {
    if (on === flowing) return;
    setWaves(on);
    if (++swaps.current === 2) {
      swaps.current = 0;
      roomOffered.set(true);
    }
  }

  /** In the Index, hovering, focusing or tapping a project shows its print. */
  function preview(id: ProjectId, animate: boolean) {
    if (expanded || id === selected) return;
    chosen.set(id);
    if (animate && !still.get())
      board.current?.querySelector(`#art-${id}`)?.animate(
        [
          { opacity: 0.48, transform: 'translateY(7px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 240, easing: 'cubic-bezier(.22,.75,.22,1)' },
      );
  }

  return (
    <section id="work" className="paper">
      <div className="wrap">
        <div className="indexhead">
          <h2 className="big">Selected work</h2>
          <a className="txt" href={site.links.github} target="_blank" rel="noopener">
            GitHub <Arrow />
          </a>
        </div>
        <div className="work-tools">
          <div role="group" aria-label="Work layout">
            <button type="button" id="waves" aria-pressed={flowing} onClick={() => arrange(true)}>
              <svg viewBox="0 0 26 18" aria-hidden="true">
                <path d="M1 6q6-6 12 0t12 0M1 13q6-6 12 0t12 0" />
              </svg>
              Waves
            </button>
            <button type="button" id="compact" aria-pressed={!flowing} onClick={() => arrange(false)}>
              <svg viewBox="0 0 26 18" aria-hidden="true">
                <path d="M1 3h24M1 9h24M1 15h24" />
              </svg>
              Index
            </button>
            <button
              type="button"
              id="room-invite"
              hidden={!room}
              aria-haspopup="dialog"
              onClick={() => openTrial('room')}
            >
              ROOM
            </button>
          </div>
          <nav aria-label="Jump to project">
            {projects.map(({ id, name }) => (
              <a key={id} href={`#p-${id}`} onClick={() => chosen.set(id)}>
                {name}
              </a>
            ))}
          </nav>
        </div>
      </div>
      <div className={flowing ? 'portfolio voyage' : 'portfolio'} ref={board}>
        {projects.map((project, i) => {
          const { id, name, summary, actions } = project;
          const active = id === selected;
          const words = (
            <>
              <p>{summary}</p>
              <div className="actions">
                {actions.map(({ label, href }) => (
                  <ActionLink key={href} href={href} className={href.startsWith('/') ? 'read' : undefined}>
                    {label}
                    {id !== 'primoo' && (
                      <>
                        {' '}
                        <Arrow />
                      </>
                    )}
                  </ActionLink>
                ))}
              </div>
            </>
          );
          return (
            <article key={id} id={`p-${id}`} className={active ? 'entry selected' : 'entry'}>
              <Crossing index={i} />
              <div
                className="project"
                onPointerMove={(e) => {
                  if (e.pointerType === 'mouse' && !document.querySelector('.art:focus')) preview(id, true);
                }}
                onFocus={() => preview(id, false)}
              >
                <h3>
                  <button
                    type="button"
                    aria-controls={`art-${id}`}
                    aria-pressed={expanded ? undefined : active}
                    disabled={expanded}
                    onClick={() => preview(id, true)}
                  >
                    <small>{String(i + 1).padStart(2, '0')}</small>
                    {id === 'primoo' ? <PrimOO /> : name}
                    {!expanded && <span className="sr-text"> preview</span>}
                  </button>
                </h3>
                {id === 'primoo' ? <div className="pitch">{words}</div> : words}
              </div>
              {exhibits[id]}
              <Art project={project} inert={!active && !expanded} shots={shots[id]} />
            </article>
          );
        })}
      </div>
    </section>
  );
}
