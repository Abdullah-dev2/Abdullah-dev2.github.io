import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '../src/routes';

const DIST = resolve(process.cwd(), 'dist');
const hasDist = existsSync(join(DIST, 'index.html'));

describe.skipIf(!hasDist)('Build-time prerendered output (T1.3)', () => {
  it('prerenders home HTML with h1, proof strip, work cards, and contact without JS', () => {
    const html = readFileSync(join(DIST, 'index.html'), 'utf-8');
    expect(html).not.toContain('<!--app-head-->');
    expect(html).not.toContain('<!--app-html-->');
    expect(html).toContain('Abdullah');
    expect(html).toContain('Hussien');
    expect(html).toContain('GoCare');
    expect(html).toContain('id="impact"');
    expect(html).toContain('id="work"');
    expect(html).toContain('id="contact"');
    expect(html).toContain('application/ld+json');
    expect(html).toContain('ProfilePage');
    expect(html).toContain('Abdullah Hussein');
  });

  it('gives every case-study route a unique title and canonical URL', () => {
    const titles = new Set<string>();
    const canonicals = new Set<string>();

    for (const route of ROUTES) {
      const file =
        route.path === '/'
          ? join(DIST, 'index.html')
          : join(DIST, route.path.replace(/^\/+/, ''), 'index.html');
      expect(existsSync(file), file).toBe(true);
      const html = readFileSync(file, 'utf-8');

      const titleMatch = html.match(/<title>([^<]+)<\/title>/);
      const canonMatch = html.match(/<link rel="canonical" href="([^"]+)"/);
      expect(titleMatch?.[1], route.path).toBeTruthy();
      expect(canonMatch?.[1], route.path).toBe(`https://abdullahhussien.me${route.path}`);

      titles.add(titleMatch![1]);
      canonicals.add(canonMatch![1]);
    }

    expect(titles.size).toBe(ROUTES.length);
    expect(canonicals.size).toBe(ROUTES.length);
  });

  it('ships robots.txt, sitemap.xml listing every route, and branded 404.html', () => {
    const robotsPath = join(DIST, 'robots.txt');
    const sitemapPath = join(DIST, 'sitemap.xml');
    const notFoundPath = join(DIST, '404.html');

    expect(existsSync(robotsPath)).toBe(true);
    expect(existsSync(sitemapPath)).toBe(true);
    expect(existsSync(notFoundPath)).toBe(true);

    expect(readFileSync(robotsPath, 'utf-8')).toContain('Sitemap: https://abdullahhussien.me/sitemap.xml');

    const sitemap = readFileSync(sitemapPath, 'utf-8');
    for (const route of ROUTES) {
      expect(sitemap).toContain(`https://abdullahhussien.me${route.path}`);
    }

    const notFound = readFileSync(notFoundPath, 'utf-8');
    expect(notFound).toContain('Page not found');
    expect(notFound).toContain('/#work');
    expect(existsSync(resolve(process.cwd(), 'dist-ssr'))).toBe(false);
  });
});
