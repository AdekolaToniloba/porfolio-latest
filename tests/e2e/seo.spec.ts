import { existsSync, readdirSync } from 'node:fs';
import { site } from '@/data/site';
import { expect, test } from './helpers';

/** Each page and the picture it is shared with. The reading list belongs to the magazine. */
const SHARED = {
  '/': 'home',
  '/work/gigsecure': 'gigsecure',
  '/work/aether': 'aether',
  '/writing': 'writing',
  '/writing/reading-list': 'writing',
  '/privacy': 'home',
};
const PAGES = Object.keys(SHARED) as Array<keyof typeof SHARED>;
const DRAFTS = existsSync('content/drafts')
  ? readdirSync('content/drafts').map((file) => file.replace(/\.mdx$/, ''))
  : [];

test('every page has its own title, description and canonical address, and the right share image', async ({
  page,
  request,
}) => {
  const titles = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    titles.add(await page.title());
    const meta = (q: string, a = 'content') => page.locator(q).getAttribute(a);
    expect((await meta('meta[name=description]'))!.length, path).toBeGreaterThan(30);
    expect((await meta('link[rel=canonical]', 'href'))!.replace(/\/$/, ''), path).toBe(
      site.url + (path === '/' ? '' : path),
    );
    await expect(page.locator('meta[name=robots]'), path).toHaveCount(0);
    const shared = await meta('meta[property="og:image"]');
    expect(shared, path).toBe(`${site.url}/og/${SHARED[path]}.jpg`);
    const image = new URL(shared!).pathname;
    expect((await request.get(image)).headers()['content-type'], image).toContain('image/jpeg');
    for (const block of await page.locator('script[type="application/ld+json"]').allTextContents())
      expect(() => JSON.parse(block)).not.toThrow();
    await expect(page.locator('h1')).toHaveCount(1);
  }
  expect(titles.size).toBe(PAGES.length);
});

test('sitemap, robots and feed are served, and old blog links move', async ({ request }) => {
  const map = await (await request.get('/sitemap.xml')).text();
  for (const path of PAGES.slice(1)) expect(map).toContain(path);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
  const feed = await request.get('/feed.xml');
  expect(feed.headers()['content-type']).toContain('rss+xml');
  expect(await feed.text()).toContain('hashnode.dev');
  const old = await request.get('/blog/hello-world', { maxRedirects: 0 });
  expect(old.status()).toBe(308);
  expect(old.headers().location).toBe('/writing');
});

test('drafts do not leak', async ({ request }) => {
  for (const slug of DRAFTS) expect((await request.get(`/writing/${slug}`)).status()).toBe(404);
  for (const path of [...PAGES, '/sitemap.xml', '/feed.xml']) {
    const text = await (await request.get(path)).text();
    for (const slug of DRAFTS) expect(text, path).not.toContain(slug);
    expect(text, path).not.toContain('Local draft');
  }
});

test('no analytics or cookies without a configured id', async ({ page, context }) => {
  const outside: string[] = [];
  page.on(
    'request',
    (r) => !r.url().startsWith('http://localhost') && !r.url().startsWith('data:') && outside.push(r.url()),
  );
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(outside).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});
