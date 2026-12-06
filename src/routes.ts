import { CASE_STUDIES } from './data/caseStudies';

export type RouteMatch =
  | { path: '/'; kind: 'home' }
  | { path: string; kind: 'case'; slug: string }
  | { path: string; kind: 'notFound' };

export interface StaticRoute {
  path: string;
  kind: 'home' | 'case';
  slug?: string;
}

export const ROUTES: StaticRoute[] = [
  { path: '/', kind: 'home' },
  ...CASE_STUDIES.map((c) => ({
    path: `/work/${c.slug}/`,
    kind: 'case' as const,
    slug: c.slug,
  })),
];

export function normalizePath(raw: string): string {
  const clean = raw.split(/[?#]/)[0] || '/';
  if (clean === '/' || clean === '/index.html') return '/';
  const withoutIndex = clean.replace(/\/index\.html$/, '');
  return withoutIndex.endsWith('/') ? withoutIndex : `${withoutIndex}/`;
}

export function resolve(rawPath: string): RouteMatch {
  const path = normalizePath(rawPath);
  if (path === '/') return { path: '/', kind: 'home' };
  const found = ROUTES.find((r) => r.kind === 'case' && r.path === path);
  if (found && found.slug) {
    return { path: found.path, kind: 'case', slug: found.slug };
  }
  return { path, kind: 'notFound' };
}
