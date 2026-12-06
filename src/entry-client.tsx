import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource/noto-sans-arabic/arabic-500.css';
import './index.css';
import App from './App';

document.documentElement.classList.add('js');

const rootEl = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App path={window.location.pathname} />
  </StrictMode>
);

if (import.meta.env.DEV || !rootEl.hasChildNodes()) {
  createRoot(rootEl).render(app);
} else {
  hydrateRoot(rootEl, app);
}
