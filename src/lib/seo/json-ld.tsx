import { absolute, site } from '@/data/site';

const personId = `${site.url}/#toni`;

export const person = {
  '@type': 'Person',
  '@id': personId,
  name: site.name,
  url: site.url,
  jobTitle: 'Frontend engineer',
  address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Lagos' },
  sameAs: Object.values(site.links),
};

export const website = {
  '@type': 'WebSite',
  '@id': `${site.url}/#site`,
  url: site.url,
  name: site.name,
  description: site.description,
  publisher: { '@id': personId },
  inLanguage: 'en',
};

export const breadcrumbs = (trail: Array<[name: string, path: string]>) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absolute(path),
  })),
});

export const article = (a: {
  type?: 'Article' | 'BlogPosting';
  title: string;
  description: string;
  path: string;
  image: string;
  published?: string;
}) => ({
  '@type': a.type ?? 'Article',
  headline: a.title,
  description: a.description,
  url: absolute(a.path),
  mainEntityOfPage: absolute(a.path),
  image: absolute(`/og/${a.image}.jpg`),
  ...(a.published && { datePublished: a.published }),
  author: person,
  publisher: { '@id': personId },
  inLanguage: 'en',
});

export function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  return (
    <script
      type="application/ld+json"
      // Escaped so that no text can close the script element.
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, '\\u003c') }}
    />
  );
}
