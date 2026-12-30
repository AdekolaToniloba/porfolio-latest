export type ProjectId = 'gigsecure' | 'aether' | 'primoo' | 'erad' | 'cksi';
export type CaseStudyId = Extract<ProjectId, 'gigsecure' | 'aether'>;

export interface Shot {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface Project {
  id: ProjectId;
  name: string;
  summary: string;
  actions: Array<{ label: string; href: string }>;
  /** Where the compact Index preview leads. */
  art: { href: string; label: string; desktop: Shot; mobile?: Shot };
}

const img = '/lagoon/img/';

export const projects: Project[] = [
  {
    id: 'gigsecure',
    name: 'GigSecure',
    summary:
      'Helps gig workers in Nigeria find insurance. I built a six-step risk assessment that saves your progress as you go.',
    actions: [
      { label: 'Case study', href: '/work/gigsecure' },
      { label: 'Live site', href: 'https://gigsecure.co' },
    ],
    art: {
      href: '/work/gigsecure',
      label: 'Read case study for GigSecure',
      desktop: {
        src: img + 'gigsecure.webp',
        width: 1600,
        height: 1112,
        alt: 'GigSecure’s insurance homepage for riders and freelancers',
      },
      mobile: { src: img + 'gs-risk-phone.webp', width: 780, height: 1688, alt: 'Mobile GigSecure' },
    },
  },
  {
    id: 'aether',
    name: 'Aether',
    summary:
      'From a notebook to a working API. I connected the build log so developers can see where a deployment stalls.',
    actions: [
      { label: 'Case study', href: '/work/aether' },
      { label: 'GitHub', href: 'https://github.com/AdekolaToniloba/notebook-deployer-fe' },
      { label: 'Live site', href: 'https://aether-860155021919.us-central1.run.app/' },
    ],
    art: {
      href: '/work/aether',
      label: 'Read case study for Aether',
      desktop: {
        src: img + 'aether.webp',
        width: 1440,
        height: 1100,
        alt: 'Aether notebook deployment homepage',
      },
    },
  },
  {
    id: 'primoo',
    name: 'PrimOO',
    summary:
      'Loans for rent, for emergencies and for the week before salary lands. I built the five-page marketing site, where the loan cards move as you scroll.',
    actions: [{ label: 'Visit PrimOO', href: 'https://getprimoo.com/' }],
    art: {
      href: 'https://getprimoo.com/',
      label: 'Visit site for PrimOO',
      desktop: {
        src: img + 'primoo.webp',
        width: 1440,
        height: 1100,
        alt: 'Loan options on the PrimOO site',
      },
      mobile: { src: img + 'primoo-phone.webp', width: 780, height: 1688, alt: 'Mobile PrimOO' },
    },
  },
  {
    id: 'erad',
    name: 'ERAD Investment',
    summary:
      'A gold monogram anchors the investment firm’s homepage. On smaller screens, the headline takes its place.',
    actions: [{ label: 'Live site', href: 'https://eradinvest.co/' }],
    art: {
      href: 'https://eradinvest.co/',
      label: 'Visit site for ERAD Investment',
      desktop: {
        src: img + 'erad.webp',
        width: 1440,
        height: 1100,
        alt: 'ERAD homepage with the gold monogram',
      },
    },
  },
  {
    id: 'cksi',
    name: 'CKSI',
    summary:
      'Families in Lagos can find a genotype test or ask about their results straight from the homepage.',
    actions: [{ label: 'Live site', href: 'https://cksi.org/' }],
    art: {
      href: 'https://cksi.org/',
      label: 'Visit site for CKSI',
      desktop: {
        src: img + 'cksi.webp',
        width: 1440,
        height: 1100,
        alt: 'A volunteer speaking at a community outreach event in Iwaya',
      },
    },
  },
];

export const project = (id: ProjectId) => projects.find((p) => p.id === id)!;

export const caseStudies: Record<CaseStudyId, { title: string; description: string; next: CaseStudyId }> = {
  gigsecure: {
    title: 'GigSecure',
    description:
      'GigSecure helps gig workers in Nigeria find insurance. I built the frontend, including the risk assessment and the report it gives you.',
    next: 'aether',
  },
  aether: {
    title: 'Aether',
    description:
      'Aether turns Jupyter notebooks into APIs on Google Cloud Run. I built the brutalist frontend and its live build log for a Codematics hackathon.',
    next: 'gigsecure',
  },
};

export const isCaseStudy = (slug: string): slug is CaseStudyId => Object.hasOwn(caseStudies, slug);
