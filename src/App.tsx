import { PROFILE } from './data/profile';
import { useCopy, useReveal } from './lib/hooks';
import { resolve } from './routes';
import { TopBar } from './components/TopBar';
import { CopyStatus } from './components/CopyStatus';
import { Footer } from './sections/Contact';
import { HomePage } from './pages/HomePage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { NotFoundPage } from './pages/NotFoundPage';

export interface AppProps {
  path?: string;
}

export default function App({ path = '/' }: AppProps) {
  const { state: copyState, copy } = useCopy(PROFILE.email);
  const onCopyEmail = () => {
    void copy();
  };

  useReveal();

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
      <TopBar
        isHome={isHome}
        onOpenAsk={isHome ? () => window.dispatchEvent(new CustomEvent('open-ask')) : undefined}
      />

      <main id="main" tabIndex={-1} className="outline-none">
        {route.kind === 'home' ? (
          <HomePage copyState={copyState} onCopyEmail={onCopyEmail} />
        ) : route.kind === 'case' ? (
          <CaseStudyPage slug={route.slug} />
        ) : (
          <NotFoundPage />
        )}
      </main>

      <Footer />
    </div>
  );
}
