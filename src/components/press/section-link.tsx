'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function SectionLink({ href, children }: { href: string; children: string }) {
  const here = usePathname() === href.split('#')[0];
  return (
    <Link href={href} aria-current={here ? 'page' : undefined}>
      {children}
    </Link>
  );
}
