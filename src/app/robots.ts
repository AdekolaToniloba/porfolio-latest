import type { MetadataRoute } from 'next';
import { absolute } from '@/data/site';

/** Preview deployments stay out of search. Vercel also marks them noindex. */
export default function robots(): MetadataRoute.Robots {
  const preview = process.env.VERCEL_ENV !== undefined && process.env.VERCEL_ENV !== 'production';
  return preview
    ? { rules: { userAgent: '*', disallow: '/' } }
    : { rules: { userAgent: '*', allow: '/' }, sitemap: absolute('/sitemap.xml') };
}
