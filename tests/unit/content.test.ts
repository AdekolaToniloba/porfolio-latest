import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findHeadings, getArticles, parseArticle, readArticles, slugify } from '@/lib/content/articles';
import { getCover, getEntries, getHomeEntries } from '@/lib/content/entries';
import { GET } from '@/app/feed.xml/route';
import sitemap from '@/app/sitemap';

/** Drafts are not in the repository, so a clean checkout has none. */
const files = ['content/articles', 'content/drafts']
  .filter((folder) => existsSync(folder))
  .flatMap((folder) => readdirSync(folder).map((file) => `${folder}/${file}`))
  .filter((file) => file.endsWith('.mdx'));

const front = (extra: string) =>
  `---\ntitle: T\ndeck: D\ntopic: Essays\n${extra}\n---\n## A heading\n\nWords here.`;

describe('articles', () => {
  it('has valid front matter in every file', () => {
    for (const file of files) expect(() => parseArticle(file, readFileSync(file, 'utf8'))).not.toThrow();
  });

  it('refuses to publish without a date or with an unknown status', () => {
    expect(() => parseArticle('x', front('status: published'))).toThrow(/date/);
    expect(() => parseArticle('x', front('status: ready'))).toThrow(/status/);
    expect(parseArticle('x', front('status: published\npublished: 2026-02-03')).published).toBe('2026-02-03');
  });

  it('refuses days that do not exist', () => {
    for (const day of ['2026-02-31', '"2026-13-40"', '2026-2-3', '"2026-03-12 or so"'])
      expect(() => parseArticle('x', front(`status: published\npublished: ${day}`)), day).toThrow(/real day/);
    expect(parseArticle('x', front("status: published\npublished: '2026-02-03'")).published).toBe(
      '2026-02-03',
    );
  });

  it('gives formatted and repeated headings their own ids, and ignores code samples', () => {
    const body = '## Use `fetch` here\n\n```bash\n## not a heading\n```\n\n## Again\n\n## [Again](/x)';
    expect(findHeadings(body)).toEqual([
      { id: 'use-fetch-here', text: 'Use fetch here' },
      { id: 'again', text: 'Again' },
      { id: 'again-2', text: 'Again' },
    ]);
  });

  it('never gives two headings the same id, and skips indented samples', () => {
    const ids = findHeadings('## A\n\n## A\n\n## A 2\n\n  ```\n## no\n  ```\n').map(({ id }) => id);
    expect(ids).toEqual(['a', 'a-2', 'a-2-2']);
  });

  it('makes stable heading ids', () => {
    expect(slugify('The bit you don’t draw')).toBe('the-bit-you-dont-draw');
    expect(parseArticle('x', front('status: draft')).headings).toEqual([
      { id: 'a-heading', text: 'A heading' },
    ]);
  });
});

/** Vitest runs with neither NODE_ENV=development nor LAGOON_DRAFTS, like a production build. */
describe('drafts stay private', () => {
  it('by status and by folder, with articles made up for the purpose', () => {
    const root = mkdtempSync(join(tmpdir(), 'lagoon-'));
    const [published, drafts] = ['articles', 'drafts'].map((name) => join(root, name));
    for (const folder of [published, drafts]) mkdirSync(folder);
    writeFileSync(join(published, 'out.mdx'), front('status: published\npublished: 2026-02-03'));
    writeFileSync(join(published, 'early.mdx'), front('status: draft'));
    writeFileSync(join(drafts, 'marked.mdx'), front('status: published\npublished: 2026-02-03'));
    const seen = (all: boolean) => readArticles(published, drafts, all).map((a) => [a.slug, a.draft]);
    expect(seen(false)).toEqual([['out', false]]);
    expect(Object.fromEntries(seen(true))).toEqual({ out: false, early: true, marked: true });
  });

  const drafts = files
    .map((file) => parseArticle(file.replace(/^.*\/|\.mdx$/g, ''), readFileSync(file, 'utf8')))
    .filter((a) => a.draft);

  it('leaves them out of every list, the sitemap and the feed', async () => {
    expect(getArticles().some((a) => a.draft)).toBe(false);
    const everything =
      JSON.stringify([getEntries(), getHomeEntries(), getCover(), sitemap()]) + (await GET().text());
    for (const { slug, title } of drafts) {
      expect(everything).not.toContain(slug);
      expect(everything).not.toContain(title);
    }
  });

  it('still has a cover and three lines for the homepage', () => {
    expect(getCover().title).toBeTruthy();
    expect(getHomeEntries()).toHaveLength(3);
  });
});
