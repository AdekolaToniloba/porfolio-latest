'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';
import { still } from '@/lib/motion/motion';

let settle: (() => void) | null = null;

/** Called by RouteMemory once the next page is in the document. */
export function settleTransition() {
  settle?.();
  settle = null;
}

/** Cross-fades into a case study where the browser supports view transitions. */
export function TransitionLink({ href, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || still.get() || !document.startViewTransition)
          return;
        e.preventDefault();
        const root = document.documentElement;
        root.dataset.vt = href.split('/').pop();
        document
          .startViewTransition(
            () =>
              new Promise<void>((resolve) => {
                settle = resolve;
                setTimeout(resolve, 900);
                router.push(href);
              }),
          )
          .finished.finally(() => delete root.dataset.vt);
      }}
    />
  );
}
