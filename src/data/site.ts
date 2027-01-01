/** The single place that knows where this site lives. Set NEXT_PUBLIC_SITE_URL when the domain is ready. */
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site = {
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ?? (fromVercel ? `https://${fromVercel}` : 'https://toniloba.vercel.app')
  ).replace(/\/$/, ''),
  name: 'Toni Adekola',
  publication: 'The Adekola Experience',
  title: 'Toni Adekola, frontend engineer in Lagos',
  description:
    'Frontend engineer in Lagos. Fintech, Web3 and civic products with real users on the other end.',
  email: 'hello@toniadekola.com',
  cv: '/Toni-Adekola-CV.pdf',
  handle: '@atoniloba',
  links: {
    github: 'https://github.com/AdekolaToniloba',
    linkedin: 'https://linkedin.com/in/adekola-toniloba-424224179',
    x: 'https://x.com/atoniloba',
    hashnode: 'https://theadekolaexperience.hashnode.dev',
  },
} as const;

export const absolute = (path: string) => new URL(path, site.url).toString();
