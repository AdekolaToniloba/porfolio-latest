'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { bookmark, jump, readBookmark, returnTo, type Bookmark } from '@/lib/navigation';
import { requestScrollFrame } from '@/lib/motion/scroll';
import { settleTransition } from './transition-link';

/** Read before the router writes its own state for this entry. */
let pending: Bookmark | null = typeof window === 'undefined' ? null : readBookmark(history.state);

/** Back returns to the same place and the same focused link, in either direction. */
export function RouteMemory() {
  const pathname = usePathname();
  const first = useRef(true);
  const moving = useRef(false);

  useEffect(() => {
    history.scrollRestoration = 'manual';
    const teardown = new AbortController();
    const { signal } = teardown;
    let timer: ReturnType<typeof setTimeout> | undefined;
    addEventListener(
      'scroll',
      () => {
        clearTimeout(timer);
        timer = setTimeout(() => !moving.current && bookmark(), 170);
      },
      { passive: true, signal },
    );
    addEventListener('pagehide', () => bookmark(), { signal });
    addEventListener(
      'popstate',
      (e) => {
        clearTimeout(timer);
        moving.current = true;
        pending = readBookmark(e.state);
      },
      { signal, capture: true },
    );
    document.addEventListener(
      'click',
      (e) => {
        const a = (e.target as Element).closest?.('a[href]');
        if (!a || e.metaKey || e.ctrlKey) return;
        clearTimeout(timer);
        bookmark(a);
        // In-page anchors keep one history entry and glide.
        const url = new URL((a as HTMLAnchorElement).href);
        if (
          e.shiftKey ||
          e.altKey ||
          !url.hash ||
          url.origin !== location.origin ||
          url.pathname !== location.pathname ||
          a.closest('dialog')
        )
          return;
        e.preventDefault();
        history.replaceState(history.state, '', url.hash);
        jump(url.hash, e.detail === 0);
      },
      { signal, capture: true },
    );
    return () => {
      clearTimeout(timer);
      teardown.abort();
    };
  }, []);

  useEffect(() => {
    // Back can be pressed before this component is listening, so the entry itself is asked too.
    const mark = pending ?? readBookmark(history.state);
    const initial = first.current;
    pending = null;
    first.current = false;
    // Late fonts can move the page, but never one the visitor is already using.
    const { href } = location;
    const settle = (again: () => void) => {
      const using = new AbortController();
      for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
        addEventListener(type, () => using.abort(), { passive: true, capture: true, signal: using.signal });
      const top = scrollY;
      void document.fonts.ready.then(() => {
        // A scrollbar drag sends none of those events. If the browser moved the page to keep its place, that is fine too.
        const moved = Math.abs(scrollY - top) > 4;
        if (!using.signal.aborted && !moved && location.href === href) again();
        using.abort();
      });
    };
    if (mark) {
      returnTo(mark);
      // Saved layouts are applied right after hydration.
      requestAnimationFrame(() => {
        returnTo(mark);
        if (initial) settle(() => returnTo(mark));
      });
    } else if (location.hash) {
      const { hash } = location;
      jump(hash, true);
      if (initial) settle(() => jump(hash, true));
    } else if (!initial) document.querySelector<HTMLElement>('.case h1')?.focus({ preventScroll: true });
    moving.current = false;
    settleTransition();
    requestScrollFrame();
  }, [pathname]);

  return null;
}
