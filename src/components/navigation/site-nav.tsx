'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { MotionToggle, SoundToggle } from '@/components/ui/controls';
import { Mark } from '@/components/ui/icons';
import { onScrollFrame } from '@/lib/motion/scroll';

interface Look {
  solid: boolean;
  up: boolean;
  cover?: string;
}

const same = (a: Look, b: Look) => a.solid === b.solid && a.up === b.up && a.cover === b.cover;

export function SiteNav() {
  const pathname = usePathname();
  const home = pathname === '/';
  const study = home ? undefined : pathname.split('/').pop();
  const ref = useRef<HTMLElement>(null);
  const [look, setLook] = useState<Look>({ solid: !home, up: false, cover: study });

  useEffect(() => {
    let lastY = scrollY;
    let next: Look;
    const box = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
    return onScrollFrame({
      measure() {
        const y = scrollY;
        if (home) {
          const spread = box('.voyage #p-primoo');
          next = {
            solid: y > 38 && (box('#contact')?.top ?? 0) > 4,
            up: y > 72 && y - lastY > 1,
            cover: spread && spread.top < 34 && spread.bottom > 34 ? 'primoo' : undefined,
          };
        } else {
          const cover = box('.c-hero');
          const onCover = cover && cover.bottom - innerWidth * 0.16 > (ref.current?.clientHeight ?? 0) / 2;
          next = { solid: true, up: false, cover: onCover ? study : undefined };
        }
        lastY = y;
      },
      update: () => setLook((previous) => (same(previous, next) ? previous : next)),
    });
  }, [home, study]);

  return (
    <header
      ref={ref}
      id="nav"
      className={['nav', look.solid && 'solid', look.up && 'up'].filter(Boolean).join(' ')}
      data-cover={look.cover}
    >
      <Link className="mark" href="/#top" aria-label="Toni Adekola, home">
        <Mark />
      </Link>
      <nav aria-label="Main">
        <Link href="/#work">Work</Link>
        <Link href="/#about">About</Link>
        <Link href="/writing" prefetch={false}>
          Writing
        </Link>
        <Link href="/#contact">Contact</Link>
      </nav>
      <SoundToggle />
      <MotionToggle />
    </header>
  );
}
