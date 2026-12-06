import { renderToString } from 'react-dom/server';
import App from './App';
import { headFor } from './lib/seo';
import { ROUTES } from './routes';

export { ROUTES };

export function render(path: string): { html: string; head: string } {
  const html = renderToString(<App path={path} />);
  const head = headFor(path);
  return { html, head };
}
