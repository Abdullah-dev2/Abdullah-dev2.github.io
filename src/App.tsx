import { PROFILE } from './data/profile';
import { useCopy, useReveal } from './lib/hooks';
import { TopBar } from './components/TopBar';
import { Hero } from './sections/Hero';
import { Summary } from './sections/Summary';
import { Contact, Footer } from './sections/Contact';

export default function App() {
  const { state: copyState, copy } = useCopy(PROFILE.email);
  const onCopyEmail = () => {
    void copy();
  };

  useReveal();

  return (
    <div className="relative min-h-screen bg-bg text-fg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-bg"
      >
        Skip to content
      </a>
      <TopBar copyState={copyState} onCopyEmail={onCopyEmail} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero copyState={copyState} onCopyEmail={onCopyEmail} />
        <Summary copyState={copyState} onCopyEmail={onCopyEmail} />
        <Contact copyState={copyState} onCopyEmail={onCopyEmail} />
      </main>
      <Footer />
    </div>
  );
}
