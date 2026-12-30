import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';

export const TOPICS = [
  'Engineering notes',
  'Behind the build',
  'Design details',
  'Case studies',
  'Essays',
] as const;
export type Topic = (typeof TOPICS)[number];

export interface Article {
  slug: string;
  title: string;
  /** The word the cover line underlines in yellow. */
  emphasis?: string;
  deck: string;
  /** A longer pitch for the magazine cover. */
  sell?: string;
  topic: Topic;
  /** Where else it is meant to run, if anywhere. */
  source?: string;
  draft: boolean;
  /** ISO date. Required to publish. */
  published?: string;
  order: number;
  featured: boolean;
  minutes: number;
  headings: Array<{ id: string; text: string }>;
  body: string;
}

const PUBLISHED = join(process.cwd(), 'content/articles');
/** Ignored by git and by deployments. A missing folder means there are no drafts here. */
const DRAFTS = join(process.cwd(), 'content/drafts');

/**
 * Drafts are visible while writing (`next dev`) and with LAGOON_DRAFTS=1. A production build
 * leaves out the page, every link to it, its sitemap entry and its feed item.
 * A hosted build refuses the flag, because everything it builds is public.
 */
if (process.env.LAGOON_DRAFTS === '1' && process.env.VERCEL)
  throw new Error('LAGOON_DRAFTS is for local builds. Remove it from this project’s environment.');
export const showDrafts = process.env.NODE_ENV === 'development' || process.env.LAGOON_DRAFTS === '1';

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** A day that exists. JavaScript would quietly turn 31 February into 3 March. */
function isDay(value: string) {
  const date = new Date(value);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(+date) && date.toISOString().slice(0, 10) === value
  );
}

/** The `##` headings of an article, in order, with an id each. The page and its contents share them. */
export function findHeadings(content: string) {
  const seen = new Set<string>();
  return [...content.replace(/^ {0,3}(`{3,}|~{3,})[\s\S]*?^ {0,3}\1/gm, '').matchAll(/^## (.+)$/gm)].map(
    ([, raw]) => {
      const text = raw
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[`*]|\b_|_\b/g, '')
        .trim();
      const base = slugify(text) || 'section';
      let id = base;
      for (let n = 2; seen.has(id); n++) id = `${base}-${n}`;
      seen.add(id);
      return { id, text };
    },
  );
}

export function parseArticle(slug: string, source: string): Article {
  const { data, content } = matter(source);
  const fail = (reason: string): never => {
    throw new Error(`content/articles/${slug}.mdx: ${reason}`);
  };
  for (const key of ['title', 'deck', 'topic'])
    if (typeof data[key] !== 'string' || !data[key]) fail(`"${key}" is missing`);
  if (!TOPICS.includes(data.topic)) fail(`unknown topic "${data.topic}"`);
  if (data.status !== 'draft' && data.status !== 'published') fail('status must be draft or published');
  // Read as written, because YAML has already corrected impossible dates.
  const written = /^["']?published["']?:[ \t]*(.+?)[ \t]*$/m.exec(source.split(/^---\s*$/m)[1])?.[1];
  const published = written?.replace(/\s+#.*$/, '').replace(/^(['"])(.*)\1$/, '$2');
  if (published !== undefined && !isDay(published)) fail('published must be a real day, like 2026-01-31');
  if (data.status === 'published' && !published) fail('a published article needs a "published" date');
  const words = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return {
    slug,
    title: data.title,
    emphasis: data.emphasis,
    deck: data.deck,
    sell: data.sell,
    topic: data.topic,
    source: data.source,
    draft: data.status === 'draft',
    published,
    order: Number(data.order ?? 100),
    featured: data.featured === true,
    minutes: Math.max(1, Math.round(words / 200)),
    headings: findHeadings(content),
    body: content,
  };
}

function readFolder(folder: string) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => parseArticle(file.slice(0, -4), readFileSync(join(folder, file), 'utf8')));
}

/** Anything in the drafts folder is a draft, whatever its front matter says. */
export function readArticles(published: string, drafts: string, withDrafts: boolean): Article[] {
  return [
    ...readFolder(published).filter((article) => withDrafts || !article.draft),
    ...(withDrafts ? readFolder(drafts).map((article) => ({ ...article, draft: true })) : []),
  ].sort((a, b) => a.order - b.order);
}

let cache: Article[] | undefined;

/** Every article a visitor is allowed to see, in magazine order. */
export function getArticles(): Article[] {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  return (cache = readArticles(PUBLISHED, DRAFTS, showDrafts));
}

export const getArticle = (slug: string) => getArticles().find((article) => article.slug === slug);
