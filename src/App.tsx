import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PROFILE, type SectionId } from './data/portfolio';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { KineticFieldCanvas } from './components/canvas/KineticFieldCanvas';
import { Navbar } from './components/chrome/Navbar';
import { HeroSection } from './sections/HeroSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { BackgroundSection } from './sections/BackgroundSection';
import { ContactSection, SiteFooter } from './sections/ContactSection';

const ORDERED_SECTIONS: SectionId[] = [
  'top',
  'experience',
  'projects',
  'background',
  'contact',
];

function copyTextFallback(text: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') {
    return false;
  }
  const previousActive = document.activeElement as HTMLElement | null;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
    previousActive?.focus?.({ preventScroll: true });
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('top');
  const [emailCopied, setEmailCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const activeSectionRef = useRef<SectionId>('top');
  const scrollRafRef = useRef(0);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const computeActiveSection = () => {
      scrollRafRef.current = 0;
      const doc = document.documentElement;
      const atBottom =
        doc.scrollHeight > window.innerHeight + 32 &&
        window.scrollY + window.innerHeight >= doc.scrollHeight - 24;

      let current: SectionId = 'top';
      if (atBottom) {
        current = 'contact';
      } else {
        const anchorY = window.scrollY + window.innerHeight * 0.3;
        for (const id of ORDERED_SECTIONS) {
          const el = document.getElementById(id);
          if (!el) continue;
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= anchorY) {
            current = id;
          }
        }
      }

      if (current !== activeSectionRef.current) {
        activeSectionRef.current = current;
        setActiveSection(current);
      }
    };

    const scheduleSync = () => {
      if (scrollRafRef.current !== 0) return;
      scrollRafRef.current = window.requestAnimationFrame(computeActiveSection);
    };

    scheduleSync();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    return () => {
      if (scrollRafRef.current !== 0) window.cancelAnimationFrame(scrollRafRef.current);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = useCallback(async () => {
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(PROFILE.email);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      copied = copyTextFallback(PROFILE.email);
    }

    if (copied) {
      setCopyError(false);
      setEmailCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setEmailCopied(false);
        copyTimerRef.current = null;
      }, 2600);
      return;
    }

    setEmailCopied(false);
    setCopyError(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to content
      </a>

      <ErrorBoundary
        fallback={
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 bg-paper"
          />
        }
      >
        <KineticFieldCanvas />
      </ErrorBoundary>

      <Navbar
        activeSection={activeSection}
        onCopyEmail={() => {
          void handleCopyEmail();
        }}
        emailCopied={emailCopied}
      />

      <main id="main-content" tabIndex={-1} className="relative z-10 outline-none">
        <HeroSection
          onCopyEmail={() => {
            void handleCopyEmail();
          }}
          emailCopied={emailCopied}
          copyError={copyError}
        />

        {/* Single continuous feathered sheet across body sections eliminates horizontal seams */}
        <div className="reading-sheet mx-auto max-w-6xl">
          <ExperienceSection />
          <ProjectsSection />
          <BackgroundSection />
          <ContactSection
            onCopyEmail={() => {
              void handleCopyEmail();
            }}
            emailCopied={emailCopied}
            copyError={copyError}
          />
        </div>
      </main>

      <SiteFooter />

      {/* App-level live status for email copy (audible to screen readers and visible mid-page on mobile) */}
      {emailCopied || copyError ? (
        <div
          role={copyError ? 'alert' : 'status'}
          aria-live={copyError ? 'assertive' : 'polite'}
          className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4"
        >
          <div
            className={[
              'pointer-events-auto inline-flex items-center gap-3 rounded-md border px-3.5 py-2 text-xs font-medium shadow-md',
              copyError
                ? 'border-oxblood/30 bg-surface text-oxblood'
                : 'border-ink/15 bg-ink text-white',
            ].join(' ')}
          >
            <span>
              {copyError
                ? `Copy blocked — ${PROFILE.email}`
                : `Copied ${PROFILE.email}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setEmailCopied(false);
                setCopyError(false);
              }}
              aria-label="Dismiss notification"
              className="-my-1 -mr-1.5 inline-flex h-7 w-7 items-center justify-center rounded hover:bg-black/10"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
