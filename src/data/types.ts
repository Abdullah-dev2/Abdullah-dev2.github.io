export type Source = 'resume' | 'portfolio' | 'repo' | 'owner';

export type LayerId = 'data' | 'embeddings' | 'models' | 'agents' | 'evaluation' | 'production';

export type FilterValue = 'all' | LayerId;

export interface Metric {
  display: string;
  label: string;
  plain?: string;
  source: Source;
  href?: string;
}

export interface Decision {
  choice: string;
  why: string;
  source: Source;
}

export interface CaseLink {
  label: string;
  href: string;
  status?: 'live' | 'may-sleep';
}

export interface CaseStudy {
  slug: string;
  title: string;
  org: string;
  client?: string;
  role?: string;
  period?: string;
  category: 'Production system' | 'Vision & research' | 'Open source';
  plain: string;
  summary: string;
  built: string[];
  decisions: Decision[];
  evaluation: string[];
  results: Metric[];
  stack: string[];
  layers: LayerId[];
  links: CaseLink[];
  featured: boolean;
  source: Source;
}

export interface PlatformCard {
  id: string;
  title: string;
  org: string;
  category: 'Production system';
  plain: string;
  facts: string;
  stack: string[];
  layers: LayerId[];
  source: Source;
}
