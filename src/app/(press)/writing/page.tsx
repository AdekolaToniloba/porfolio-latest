import Link from 'next/link';
import { Contents } from '@/components/press/contents';
import { fit } from '@/components/ui/fit';
import { site } from '@/data/site';
import { TOPICS } from '@/lib/content/articles';
import { getCover, getEntries } from '@/lib/content/entries';
import { breadcrumbs, JsonLd, person } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: `Writing · ${site.publication}`,
  description: 'Essays and engineering notes by Toni Adekola, a frontend engineer in Lagos.',
  path: '/writing',
  image: 'writing',
  imageAlt: 'The Adekola Experience, issue 01.',
});

function Emphasised({ title, word }: { title: string; word?: string }) {
  if (!word || !title.includes(word)) return title;
  const at = title.indexOf(word);
  return (
    <>
      {title.slice(0, at)}
      <em>{word}</em>
      {title.slice(at + word.length)}
    </>
  );
}

export default function Writing() {
  const cover = getCover();
  const entries = getEntries();
  const topics = TOPICS.filter((topic) => entries.some((e) => e.topic === topic));
  return (
    <main id="main">
      <section className="issue" aria-labelledby="mast">
        <div className="folio">
          <span>Issue 01</span>
          {cover.draft && <span>Preview</span>}
        </div>
        <div className="fitbox">
          <h1 id="mast" className="fit" style={fit('masthead')}>
            {site.publication}
          </h1>
        </div>
        <p className="intro">
          I’m Toni, a frontend engineer in Lagos. I write about products I build, bugs I chase and details I
          can’t leave alone.
        </p>
        <Link href={cover.href} className="feature">
          <div className="cover">
            {/* eslint-disable-next-line @next/next/no-img-element -- vector */}
            <img
              src="/lagoon/img/crossing.svg"
              width="1536"
              height="1024"
              fetchPriority="high"
              alt="A conductor calls from the open door of a yellow danfo riding a wave beside a Lagos bridge."
            />
          </div>
          <div className="sell">
            <span className="kicker">{cover.topic}</span>
            <h2>
              <Emphasised title={cover.title} word={cover.emphasis} />
            </h2>
            <p>{cover.sell}</p>
            <strong>
              Read the cover story <span>→</span>
            </strong>
            <small>{cover.note}</small>
          </div>
        </Link>
      </section>
      <Contents entries={entries} topics={topics} />
      <aside className="last">
        <h2>From my desk</h2>
        <p>
          I’ve gathered the essays, engineering write-ups and talks I’d study for each kind of story, with an
          exercise for your next draft.
        </p>
        <Link href="/writing/reading-list">Open the reading list →</Link>
      </aside>
      <JsonLd
        graph={[
          person,
          breadcrumbs([
            [site.name, '/'],
            ['Writing', '/writing'],
          ]),
        ]}
      />
    </main>
  );
}
