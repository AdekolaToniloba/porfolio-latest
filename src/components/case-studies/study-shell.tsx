import Link from 'next/link';
import type { ReactNode } from 'react';
import { TransitionLink } from '@/components/navigation/transition-link';
import { fit } from '@/components/ui/fit';
import { Picture } from '@/components/ui/picture';
import { caseStudies, project, type CaseStudyId } from '@/data/projects';
import { getArticle } from '@/lib/content/articles';
import { RiseOnScroll } from './rise-on-scroll';

interface StudyProps {
  id: CaseStudyId;
  tone?: 'sun';
  lead: string;
  facts: Array<[term: string, detail: ReactNode]>;
  shotAlt: string;
  /** Slug of the engineering note that goes with this study. */
  note: string;
  children: ReactNode;
}

/** The cover, the facts and the way to the next study. */
export function Study({ id, tone, lead, facts, shotAlt, note, children }: StudyProps) {
  const { title, next } = caseStudies[id];
  const { desktop } = project(id).art;
  const related = getArticle(note);
  return (
    <main className="case" id={id}>
      <article>
        <header className={tone ? `c-hero ${tone}` : 'c-hero'}>
          <div className="fitbox">
            <h1 className="fit" style={fit(`${id}-title`)} tabIndex={-1}>
              {title}
            </h1>
          </div>
          <div className="c-intro">
            <p className="lead">{lead}</p>
            <dl>
              {facts.map(([term, detail]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="shot vt">
            <Picture
              src={desktop.src}
              width={desktop.width}
              height={desktop.height}
              alt={shotAlt}
              quality={85}
              sizes="(max-width: 820px) 90vw, 92vw"
              loading="eager"
            />
          </figure>
        </header>
        {children}
        <aside className="related-note wrap" aria-label="Related writing">
          {related && (
            <Link href={`/writing/${related.slug}`} prefetch={false}>
              Read the engineering note &nbsp; → <strong>{related.title}</strong>
            </Link>
          )}
          <Link href="/writing#contents" prefetch={false}>
            All writing
          </Link>
        </aside>
        <TransitionLink className={next === 'gigsecure' ? 'next green' : 'next'} href={`/work/${next}`}>
          <span>Next case study</span>
          <div className="fitbox">
            <strong className="fit" style={fit(`${next}-next`)}>
              {caseStudies[next].title}
            </strong>
          </div>
        </TransitionLink>
      </article>
      <RiseOnScroll />
    </main>
  );
}
