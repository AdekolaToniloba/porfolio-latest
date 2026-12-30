import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArticleBody } from '@/components/press/article-body';
import { ReadMarker } from '@/components/press/read-marker';
import { site } from '@/data/site';
import { getArticle, getArticles } from '@/lib/content/articles';
import { getNextArticle, longDate } from '@/lib/content/entries';
import { article as articleData, breadcrumbs, JsonLd, person } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';

type Props = PageProps<'/writing/[slug]'>;

export const dynamicParams = false;
export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }));

async function load(params: Props['params']) {
  const { slug } = await params;
  return getArticle(slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const article = await load(params);
  return {
    ...pageMetadata({
      title: `${article.title} · ${site.publication}`,
      description: article.deck,
      path: `/writing/${article.slug}`,
      image: 'writing',
      article: { published: article.published },
    }),
    ...(article.draft && { robots: { index: false, follow: false } }),
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await load(params);
  const next = getNextArticle(article.slug);
  const path = `/writing/${article.slug}`;
  const byline = [
    'Toni Adekola',
    article.source,
    article.draft ? 'Local draft' : longDate(article.published!),
    `${article.minutes} min read`,
  ].filter(Boolean);
  return (
    <main id="main">
      <article className="story">
        <header className="headline">
          <Link className="mini" href="/writing">
            {site.publication}
          </Link>
          <div className="kicker">{article.topic}</div>
          <h1>{article.title}</h1>
          <p>{article.deck}</p>
          <div className="byline">{byline.join(' \u00a0 · \u00a0 ')}</div>
        </header>
        {article.headings.length > 2 && (
          <nav className="toc" aria-label="In this article">
            {article.headings.map(({ id, text }) => (
              <a key={id} href={`#${id}`}>
                {text}
              </a>
            ))}
          </nav>
        )}
        <ArticleBody body={article.body} headings={article.headings} />
        <ReadMarker slug={article.slug} />
      </article>
      <nav className="chapters" aria-label="Continue reading">
        <Link href="/writing#contents">← Contents</Link>
        {next && (
          <Link href={`/writing/${next.slug}`}>
            <small>Next article →</small>
            {next.title}
          </Link>
        )}
      </nav>
      <JsonLd
        graph={[
          person,
          articleData({
            type: 'BlogPosting',
            title: article.title,
            description: article.deck,
            path,
            image: 'writing',
            published: article.published,
          }),
          breadcrumbs([
            [site.name, '/'],
            ['Writing', '/writing'],
            [article.title, path],
          ]),
        ]}
      />
    </main>
  );
}
