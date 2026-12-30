import { notFound } from 'next/navigation';
import { Aether } from '@/components/case-studies/aether';
import { GigSecure } from '@/components/case-studies/gigsecure';
import { caseStudies, isCaseStudy } from '@/data/projects';
import { site } from '@/data/site';
import { article, breadcrumbs, JsonLd, person } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';

const studies = { gigsecure: GigSecure, aether: Aether };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(caseStudies).map((slug) => ({ slug }));

type Props = PageProps<'/work/[slug]'>;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  if (!isCaseStudy(slug)) notFound();
  const { title, description } = caseStudies[slug];
  return pageMetadata({
    title: `${title}, a case study by ${site.name}`,
    description,
    path: `/work/${slug}`,
    image: slug,
    imageAlt: `The ${title} case study cover.`,
  });
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  if (!isCaseStudy(slug)) notFound();
  const Study = studies[slug];
  const { title, description } = caseStudies[slug];
  const path = `/work/${slug}`;
  return (
    <>
      <Study />
      <JsonLd
        graph={[
          person,
          article({ title: `${title} case study`, description, path, image: slug }),
          breadcrumbs([
            [site.name, '/'],
            ['Work', '/#work'],
            [title, path],
          ]),
        ]}
      />
    </>
  );
}
