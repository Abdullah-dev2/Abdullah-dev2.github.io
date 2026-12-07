import { lazy, Suspense, useEffect, useState } from 'react';
import { PROFILE } from './data/profile';
import { useCopy, useReveal } from './lib/hooks';
import { resolve } from './routes';
import { TopBar } from './components/TopBar';
import { CopyStatus } from './components/CopyStatus';
import { Footer } from './sections/Contact';
import { HomePage } from './pages/HomePage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { NotFoundPage } from './pages/NotFoundPage';

const AskSheet = lazy(() => import('./components/stage/AskSheet').then((m) => ({ default: m.AskSheet })));

export interface AppProps {
  path?: string;
}

export default function App({ path = '/' }: AppProps) {
  const { state: copyState, copy } = useCopy(PROFILE.email);
  const [askOpen, setAskOpen] = useState(false);
  const [askMounted, setAskMounted] = useState(false);

  const onCopyEmail = () => {
    void copy();
  };

  const openAsk = () => {
    setAskMounted(true);
    setAskOpen(true);
  };

  useReveal();

  useEffect(() => {
    const onOpenAsk = () => openAsk();
    window.addEventListener('open-ask', onOpenAsk);
    return () => window.removeEventListener('open-ask', onOpenAsk);
  }, []);

  const route = resolve(path);
  const isHome = route.kind === 'home';

  return (
    <div className="relative min-h-screen bg-bg text-fg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-bg"
      >
        Skip to content
      </a>

      <CopyStatus state={copyState} />
      <TopBar isHome={isHome} onOpenAsk={openAsk} />

      <main id="main" tabIndex={-1} className="outline-none">
        {route.kind === 'home' ? (
          <HomePage copyState={copyState} onCopyEmail={onCopyEmail} onOpenAsk={openAsk} />
        ) : route.kind === 'case' ? (
          <CaseStudyPage slug={route.slug} />
        ) : (
          <NotFoundPage />
        )}
      </main>

      <Footer />

      {askMounted ? (
        <Suspense fallback={null}>
          <AskSheet open={askOpen} onOpenChange={setAskOpen} isHome={isHome} />
        </Suspense>
      ) : null}
    </div>
  );
}
