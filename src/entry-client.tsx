import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './fonts.css';
import '@fontsource/noto-sans-arabic/arabic-500.css';
import './index.css';
import App from './App';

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
