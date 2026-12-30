import Link from 'next/link';
import { Mark } from '@/components/ui/icons';
import { site } from '@/data/site';
import { FeedDialog } from './feed-dialog';
import { SectionLink } from './section-link';

/** Plain anchors go back to the portfolio, which is a separate document with its own styles. */
export function Strap() {
  return (
    <header className="strap">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- different root layout */}
      <a className="back" aria-label="Toni Adekola, portfolio" href="/">
        <Mark width={48} height={30} />
        <span>Portfolio</span>
      </a>
      <nav aria-label="Publication">
        <SectionLink href="/writing#contents">Contents</SectionLink>
        <SectionLink href="/writing/reading-list">Reading list</SectionLink>
        <FeedDialog address={`${site.url}/feed.xml`} />
      </nav>
    </header>
  );
}

export function Colophon() {
  return (
    <footer className="colophon">
      <Link href="/writing">{site.publication}</Link>
      <div>
        <Link href="/privacy">Privacy</Link>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- different root layout */}
        <a href="/#contact">Contact</a>
        <a href={site.links.hashnode}>Hashnode ↗</a>
        <a href={site.links.x}>X ↗</a>
      </div>
    </footer>
  );
}
