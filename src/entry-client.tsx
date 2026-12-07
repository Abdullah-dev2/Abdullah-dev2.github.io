import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './fonts.css';
import '@fontsource/noto-sans-arabic/arabic-500.css';
import './index.css';
import App from './App';
import { resolve } from './routes';

const rootEl = document.getElementById('root')!;
const currentPath = window.location.pathname;
const prerenderedPath = rootEl.getAttribute('data-prerendered-path');

const app = (
  <StrictMode>
    <App path={currentPath} />
  </StrictMode>
);

const canHydrate =
  !import.meta.env.DEV &&
  rootEl.hasChildNodes() &&
  prerenderedPath !== null &&
  resolve(prerenderedPath).kind === resolve(currentPath).kind &&
  resolve(prerenderedPath).path === resolve(currentPath).path;

if (canHydrate) {
  hydrateRoot(rootEl, app);
} else {
  if (rootEl.hasChildNodes()) rootEl.innerHTML = '';
  createRoot(rootEl).render(app);
}
