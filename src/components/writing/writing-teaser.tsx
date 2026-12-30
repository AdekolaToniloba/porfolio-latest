import Link from 'next/link';
import { TrialButton } from '@/components/treasure-hunt/hunt-buttons';
import { getArticle } from '@/lib/content/articles';
import { getHomeEntries } from '@/lib/content/entries';

/** The three pieces the longer teaser promises. */
const PROMISED = ['how-the-danfo-stays-afloat', 'what-survives-a-reload', 'the-build-is-running'];

export function WritingTeaser() {
  const hasArticles = PROMISED.every(getArticle);
  return (
    <section className="writing paper" id="writing">
      <div className="wrap">
        <h2>
          Writing{' '}
          <TrialButton trial="records" className="sketch" label="Tune the antenna on the apple">
            <svg viewBox="0 0 60 60" aria-hidden="true">
              <path d="M30 24Q14 15 11 29T20 52Q25 54 30 51Q44 57 49 36Q50 16 30 24ZM30 23l-2-10q5-8 14-6q-3 8-14 7M21 23Q3 8 2 32m37-10q19-13 18 8M19 30l-2 6" />
            </svg>
          </TrialButton>
        </h2>
        <Link className="teaser" href="/writing" prefetch={false}>
          {/* eslint-disable-next-line @next/next/no-img-element -- vector */}
          <img
            src="/lagoon/img/crossing.svg"
            width="1536"
            height="1024"
            loading="lazy"
            alt="A yellow danfo surfs a wave on Lagos Lagoon."
          />
          <div>
            <small>From my desk</small>
            <h3>The Adekola Experience</h3>
            <p>
              {hasArticles
                ? 'How I made a danfo float, what survives a reload and why a spinner can’t tell you if a build failed.'
                : 'Essays on frontend work, and the stories behind GigSecure and Aether.'}
            </p>
            <strong>Open the magazine →</strong>
          </div>
        </Link>
        <ul>
          {getHomeEntries().map(({ title, href, note }) => (
            <li key={href}>
              <Link href={href} prefetch={false}>
                <span>{title}</span>
                <small>{note}</small>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
