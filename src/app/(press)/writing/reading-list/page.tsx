import Link from 'next/link';
import { shelves } from '@/data/reading-list';
import { site } from '@/data/site';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: `Reading list · ${site.publication}`,
  description: 'Fourteen articles, talks and resources for writing about software.',
  path: '/writing/reading-list',
  image: 'writing',
});

export default function ReadingList() {
  return (
    <main id="main">
      <header className="headline">
        <Link href="/writing" className="mini">
          {site.publication}
        </Link>
        <div className="kicker">Issue 01 &nbsp; / &nbsp; The editor’s shelf</div>
        <h1>Reading list</h1>
        <p>
          Fourteen articles, talks and resources for writing about software. Each section ends with something
          to try in your own draft.
        </p>
      </header>
      {shelves.map(({ name, picks, exercise }, i) => (
        <section className="shelf" id={`shelf-${i + 1}`} key={name}>
          <h2>{name}</h2>
          {picks.map(({ kind, title, href, why }) => (
            <div className="book" key={href}>
              <small>{kind}</small>
              <h3>
                <a href={href}>{title}&nbsp;↗</a>
              </h3>
              <p>{why}</p>
            </div>
          ))}
          <p className="exercise">{exercise}</p>
        </section>
      ))}
      <JsonLd
        graph={[
          breadcrumbs([
            [site.name, '/'],
            ['Writing', '/writing'],
            ['Reading list', '/writing/reading-list'],
          ]),
        ]}
      />
    </main>
  );
}
