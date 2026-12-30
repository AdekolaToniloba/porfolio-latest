import { hashnodePosts, hashnodeUrl } from '@/data/hashnode';
import { getArticles, type Article, type Topic } from './articles';

/** One line in the magazine's table of contents. */
export interface Entry {
  title: string;
  href: string;
  topic: Topic;
  source: string;
  origin: { name: string; note: string };
}

const day = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const longDate = (iso: string) => day.format(new Date(iso));

export const articleNote = (a: Article) =>
  a.draft ? 'Local draft' : `${longDate(a.published!)} · ${a.minutes} min`;

const own = (a: Article): Entry => ({
  title: a.title,
  href: `/writing/${a.slug}`,
  topic: a.topic,
  source: a.source ?? 'Issue 01',
  origin: { name: a.source ?? 'From my desk', note: articleNote(a) },
});

const study = (title: string, href: string, note: string): Entry => ({
  title,
  href,
  topic: 'Case studies',
  source: 'Interactive',
  origin: { name: 'Interactive', note },
});

export function getEntries(): Entry[] {
  const ordered: Array<[order: number, entry: Entry]> = [
    ...getArticles().map((a): [number, Entry] => [a.order, own(a)]),
    [2, study('GigSecure', '/work/gigsecure', 'Insurance')],
    [4, study('Aether', '/work/aether', 'Developer tools')],
  ];
  return [
    ...ordered.sort(([a], [b]) => a - b).map(([, entry]) => entry),
    ...hashnodePosts.map((post) => ({
      title: post.title,
      href: hashnodeUrl(post),
      topic: post.topic,
      source: 'Hashnode',
      origin: { name: 'Hashnode', note: `${longDate(post.published)} · ${post.minutes} min` },
    })),
  ];
}

export interface Cover {
  title: string;
  emphasis?: string;
  sell: string;
  topic: Topic;
  href: string;
  note: string;
  draft: boolean;
}

/** The first article in the issue, or the newest published post while the articles are drafts. */
export function getCover(): Cover {
  const [lead] = getArticles();
  if (lead)
    return {
      title: lead.title,
      emphasis: lead.emphasis,
      sell: lead.sell ?? lead.deck,
      topic: lead.topic,
      href: `/writing/${lead.slug}`,
      note: articleNote(lead),
      draft: lead.draft,
    };
  const [post] = hashnodePosts;
  return {
    title: post.title,
    sell: post.deck ?? '',
    topic: post.topic,
    href: hashnodeUrl(post),
    note: `Hashnode · ${longDate(post.published)} · ${post.minutes} min`,
    draft: false,
  };
}

/** Three lines under the magazine teaser on the homepage. */
export function getHomeEntries() {
  return [
    ...getArticles()
      .filter((a) => a.featured)
      .map((a) => ({
        title: a.title,
        href: `/writing/${a.slug}`,
        note: `${a.source ?? 'From my desk'} · ${a.draft ? 'Local draft' : month.format(new Date(a.published!))}`,
      })),
    ...hashnodePosts.map((post) => ({
      title: post.title,
      href: hashnodeUrl(post),
      note: `Hashnode · ${month.format(new Date(post.published))}`,
    })),
  ].slice(0, 3);
}

/** The article to offer at the end of this one. */
export function getNextArticle(slug: string) {
  const all = getArticles();
  const next = all[(all.findIndex((a) => a.slug === slug) + 1) % all.length];
  return next && next.slug !== slug ? next : undefined;
}
