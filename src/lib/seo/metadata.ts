import type { Metadata, Viewport } from 'next';
import { site } from '@/data/site';

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export const icons = { icon: { url: '/lagoon/img/danfo.svg', type: 'image/svg+xml' } };

interface Page {
  /** The whole browser title. */
  title: string;
  description: string;
  path: string;
  /** 1200 by 630, in public/og. */
  image?: string;
  imageAlt?: string;
  article?: { published?: string };
}

/** Title, canonical address and share card for one page. */
export function pageMetadata({
  title,
  description,
  path,
  image = 'home',
  imageAlt,
  article,
}: Page): Metadata {
  const images = [{ url: `/og/${image}.jpg`, width: 1200, height: 630, alt: imageAlt ?? title }];
  return {
    metadataBase: new URL(site.url),
    title,
    description,
    icons,
    authors: [{ name: site.name, url: site.url }],
    alternates: {
      canonical: path,
      types: { 'application/rss+xml': [{ url: '/feed.xml', title: site.publication }] },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: 'en_NG',
      images,
      ...(article
        ? { type: 'article' as const, publishedTime: article.published, authors: [site.url] }
        : { type: 'website' as const }),
    },
    twitter: { card: 'summary_large_image', creator: site.handle, title, description, images },
  };
}
