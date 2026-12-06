import type { Metric, Source } from './types';

export interface Profile {
  name: string;
  alternateName: string;
  firstName: string;
  lastName: string;
  role: string;
  employer: string;
  location: string;
  availability: string;
  /** The same, short enough for a badge. */
  availabilityShort: string;
  heroRole: string;
  heroValue: string;
  heroProof: string;
  metaDescription: string;
  email: string;
  emailUser: string;
  emailDomain: string;
  githubUrl: string;
  githubHandle: string;
  repoUrl: string;
  linkedinUrl: string;
  domain: string;
  siteUrl: string;
  resumePath: string;
  resumeFileName: string;
  portraitJpg: string;
  avatar: string;
  portraitAlt: string;
  source: Source;
}

export const PROFILE: Profile = {
  name: 'Abdullah Hussien',
  alternateName: 'Abdullah Hussein',
  firstName: 'Abdullah',
  lastName: 'Hussien',
  role: 'AI Engineer',
  employer: 'Adwat',
  location: 'Cairo, Egypt',
  availability: 'Open to remote, hybrid, or on-site roles worldwide — relocation welcome.',
  availabilityShort: 'Open to roles worldwide · relocation welcome',
  heroRole: 'AI engineer at Adwat, building AI for Arabic and English products.',
  heroValue:
    'I ship search, recommendation and LLM systems to production, and measure them before they ship.',
  heroProof:
    'Latest: co-led the GoCare recommendation-engine rewrite. Median latency cut by up to 50× (230 ms → 4.6 ms); peak throughput 16.5 → 214 requests per second.',
  metaDescription:
    'Abdullah Hussien is an AI engineer in Cairo building search, recommendation and LLM systems for Arabic and English products.',
  email: 'abdullahhussien200377@gmail.com',
  emailUser: 'abdullahhussien200377',
  emailDomain: 'gmail.com',
  githubUrl: 'https://github.com/Abdullah-dev2',
  githubHandle: 'Abdullah-dev2',
  repoUrl: 'https://github.com/Abdullah-dev2/Abdullah-dev2.github.io',
  linkedinUrl: 'https://www.linkedin.com/in/abdullah-hussein-0a7334258',
  domain: 'abdullahhussien.me',
  siteUrl: 'https://abdullahhussien.me',
  resumePath: '/resume.pdf',
  resumeFileName: 'Abdullah-Hussien-AI-Engineer-CV.pdf',
  portraitJpg: '/portrait.jpg',
  avatar: '/avatar.webp',
  portraitAlt: 'Portrait of Abdullah Hussien wearing glasses, a navy suit and a burgundy tie',
  source: 'owner',
};

export const HEADLINE: Metric[] = [
  {
    display: 'Up to 50×',
    label: 'faster recommendations',
    plain: 'median latency 230 ms → 4.6 ms at GoCare',
    source: 'resume',
    href: '/work/gocare-recommender/',
  },
  {
    display: '16.5 → 214',
    label: 'requests per second at peak',
    plain: 'same recommendation service, after the rewrite',
    source: 'resume',
    href: '/work/gocare-recommender/',
  },
  {
    display: '3.6–4.1×',
    label: 'lower LLM cost, same quality',
    plain: 'one chairman model vs. the full council on a 25-question benchmark',
    source: 'resume',
    href: '/work/llm-council/',
  },
  {
    display: '479 → ~2,000',
    label: 'automated tests',
    plain: '95% coverage on the recommendation engine',
    source: 'resume',
    href: '/work/gocare-recommender/',
  },
];
