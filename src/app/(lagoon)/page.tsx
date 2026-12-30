import { About } from '@/components/about/about';
import { Contact } from '@/components/contact/contact';
import { Hero } from '@/components/hero/hero';
import { Details } from '@/components/work/details';
import { Work } from '@/components/work/work';
import { WritingTeaser } from '@/components/writing/writing-teaser';
import { site } from '@/data/site';
import { JsonLd, person, website } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: site.title,
  description: site.description,
  path: '/',
  imageAlt: 'A yellow danfo floats on Lagos Lagoon under the name Toni Adekola.',
});

export default function Home() {
  return (
    <main id="home">
      <Hero />
      <Work />
      <Details />
      <About />
      <WritingTeaser />
      <Contact />
      <JsonLd graph={[person, website]} />
    </main>
  );
}
