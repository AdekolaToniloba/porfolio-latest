import { hashnodePosts, hashnodeUrl } from '@/data/hashnode';
import { absolute, site } from '@/data/site';
import { getArticles } from '@/lib/content/articles';

export const dynamic = 'force-static';

const escape = (text: string) =>
  text.replace(
    /[<>&'"]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!,
  );

export function GET() {
  const items = [
    ...getArticles()
      .filter((a) => !a.draft)
      .map((a) => ({
        title: a.title,
        link: absolute(`/writing/${a.slug}`),
        date: a.published!,
        deck: a.deck,
      })),
    ...hashnodePosts.map((p) => ({ title: p.title, link: hashnodeUrl(p), date: p.published, deck: p.deck })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escape(site.publication)}</title>
<link>${absolute('/writing')}</link>
<atom:link href="${absolute('/feed.xml')}" rel="self" type="application/rss+xml"/>
<description>Essays and engineering notes by ${escape(site.name)}.</description>
<language>en</language>
${items
  .map(
    ({ title, link, date, deck }) => `<item>
<title>${escape(title)}</title>
<link>${escape(link)}</link>
<guid isPermaLink="true">${escape(link)}</guid>
<pubDate>${new Date(date).toUTCString()}</pubDate>${deck ? `\n<description>${escape(deck)}</description>` : ''}
</item>`,
  )
  .join('\n')}
</channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
