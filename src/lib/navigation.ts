import type { ProjectId } from '@/data/projects';
import { still } from './motion/motion';
import { selected, waves } from './work-layout';

/**
 * Moves to an anchor on the homepage. Project anchors centre the spread and focus its first link,
 * everything else aligns to the top.
 */
export function jump(hash: string, instant = false) {
  const el = document.getElementById(hash.slice(1)) ?? document.getElementById('top');
  if (!el) return;
  const behavior = still.get() || instant ? 'instant' : 'smooth';
  if (el.classList.contains('entry')) {
    const flowing = el.closest('.voyage') !== null;
    el.querySelector<HTMLElement>('.actions a')?.focus({ preventScroll: true });
    (flowing ? el : (el.querySelector('.project') ?? el)).scrollIntoView({ block: 'center', behavior });
    return;
  }
  if (el.id !== 'top') {
    if (el.tabIndex < 0) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }
  el.scrollIntoView({ block: 'start', behavior });
}

export interface Bookmark {
  top: number;
  /** Position of the last used link among the links on the page, or -1. */
  link: number;
  /** The project on show in the Index. */
  project?: ProjectId;
  waves?: boolean;
}

const links = () => [...document.querySelectorAll<HTMLAnchorElement>('#content a[href]')];

/** Keeps the scroll position in the history entry it belongs to. */
export function bookmark(target: Element | null = document.activeElement) {
  if (document.querySelector('dialog[open]')) return;
  const mark: Bookmark = {
    top: scrollY,
    link: links().indexOf(target as HTMLAnchorElement),
    project: selected.get(),
    waves: waves.get(),
  };
  history.replaceState({ ...history.state, lagoon: mark }, '');
}

export const readBookmark = (state: unknown): Bookmark | null =>
  (state as { lagoon?: Bookmark } | null)?.lagoon ?? null;

export function returnTo({ top, link, project, waves: flowing }: Bookmark) {
  // What this entry looked like, without changing the saved preference.
  if (flowing !== undefined) waves.set(flowing);
  if (project) selected.set(project);
  scrollTo({ top, behavior: 'instant' });
  if (link >= 0) links()[link]?.focus({ preventScroll: true });
}
