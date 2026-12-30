import type { Topic } from '@/lib/content/articles';
import { site } from './site';

/** Already published elsewhere. These stay at their original addresses. */
export interface HashnodePost {
  title: string;
  deck?: string;
  slug: string;
  topic: Topic;
  published: string;
  minutes: number;
}

export const hashnodePosts: HashnodePost[] = [
  {
    title: 'From frontend to full stack',
    deck: 'A developer’s journey into backend territory.',
    slug: 'from-frontend-to-full-stack-a-developers-journey-into-backend-territory',
    topic: 'Essays',
    published: '2024-07-05',
    minutes: 4,
  },
  {
    title: 'Svelte vs React: Which is best for your project?',
    slug: 'svelte-vs-react-which-is-best-for-your-project',
    topic: 'Engineering notes',
    published: '2024-07-05',
    minutes: 7,
  },
  {
    title: 'The future of frontend development',
    slug: 'the-future-of-frontend-development',
    topic: 'Essays',
    published: '2023-07-31',
    minutes: 21,
  },
];

export const hashnodeUrl = (post: HashnodePost) => `${site.links.hashnode}/${post.slug}`;
