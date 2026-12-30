'use client';

import { useEffect, useRef } from 'react';
import { track } from '@/lib/analytics/track';

/** Sits at the end of an article. Reaching it counts as reading it. */
export function ReadMarker({ slug }: { slug: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const opened = performance.now();
    const watcher = new IntersectionObserver(([entry]) => {
      // Someone who jumps straight to the end has not read it.
      if (!entry.isIntersecting || performance.now() - opened < 15_000) return;
      watcher.disconnect();
      track('article_read', { article: slug });
    });
    watcher.observe(ref.current!);
    return () => watcher.disconnect();
  }, [slug]);
  return <span ref={ref} aria-hidden="true" />;
}
