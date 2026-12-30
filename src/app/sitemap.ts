import type { MetadataRoute } from 'next';
import { caseStudies } from '@/data/projects';
import { absolute } from '@/data/site';
import { getArticles } from '@/lib/content/articles';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute('/') },
    ...Object.keys(caseStudies).map((slug) => ({ url: absolute(`/work/${slug}`) })),
    { url: absolute('/writing') },
    ...getArticles()
      .filter((a) => !a.draft)
      .map((a) => ({ url: absolute(`/writing/${a.slug}`), lastModified: a.published })),
    { url: absolute('/writing/reading-list') },
    { url: absolute('/privacy') },
  ];
}
