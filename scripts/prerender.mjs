import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DIST = resolve(ROOT, 'dist');
const ASSETS = join(DIST, 'assets');
const SSR_DIR = resolve(ROOT, 'dist-ssr');
const SITE_URL = 'https://abdullahhussien.me';

function findFontPreloads() {
  const files = readdirSync(ASSETS);
  const targets = [
    files.find((f) => /^bricolage-grotesque-latin-wght-normal.*\.woff2$/.test(f)),
    files.find((f) => /^instrument-sans-latin-wght-normal.*\.woff2$/.test(f)),
    files.find((f) => /^jetbrains-mono-latin-wght-normal.*\.woff2$/.test(f)),
  ].filter(Boolean);

  return targets
    .map(
      (file) =>
        `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${file}" />`
    )
    .join('\n    ');
}

async function main() {
  const templatePath = join(DIST, 'index.html');
  const template = readFileSync(templatePath, 'utf-8');

  if (!template.includes('<!--app-head-->') || !template.includes('<!--app-html-->')) {
    throw new Error('dist/index.html is missing <!--app-head--> or <!--app-html--> placeholders.');
  }

  const fontPreloads = findFontPreloads();
  const entryUrl = pathToFileURL(join(SSR_DIR, 'entry-server.js')).href;
  const { render, ROUTES } = await import(entryUrl);

  const renderPage = (routePath) => {
    const { html, head } = render(routePath);
    const fullHead = fontPreloads ? `${fontPreloads}\n    ${head}` : head;
    return template
      .replace('<!--app-head-->', fullHead)
      .replace('<div id="root"><!--app-html--></div>', `<div id="root" data-prerendered-path="${routePath}">${html}</div>`);
  };

  for (const route of ROUTES) {
    const outPath =
      route.path === '/'
        ? join(DIST, 'index.html')
        : join(DIST, route.path.replace(/^\/+/, ''), 'index.html');
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, renderPage(route.path), 'utf-8');
  }

  writeFileSync(join(DIST, '404.html'), renderPage('/404/'), 'utf-8');

  const today = new Date().toISOString().slice(0, 10);
  const urls = ROUTES.map(
    (route) =>
      `  <url>\n    <loc>${SITE_URL}${route.path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`
  ).join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  writeFileSync(join(DIST, 'sitemap.xml'), sitemap, 'utf-8');

  rmSync(SSR_DIR, { recursive: true, force: true });
  console.log(`Prerendered ${ROUTES.length} routes + 404.html + sitemap.xml`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
