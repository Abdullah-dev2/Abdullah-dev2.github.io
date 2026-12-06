import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PROFILE,
  type PortfolioProject,
  type SectionId,
} from './data/portfolio';
import {
  createLenisController,
  prefersReducedMotion,
  registerMotionPlugins,
  type LenisController,
} from './lib/motion';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import {
  FluidInkCanvas,
  triggerFluidBloom,
} from './components/canvas/FluidInkCanvas';
import { Navbar } from './components/chrome/Navbar';
import { CommandPalette } from './components/chrome/CommandPalette';
import { ProjectDrawer } from './components/chrome/ProjectDrawer';
import { Toast, type ToastMessage } from './components/chrome/Toast';
import { HeroSection } from './sections/HeroSection';
import { WorkSection } from './sections/WorkSection';
import { ImpactSection } from './sections/ImpactSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { ContactSection, SiteFooter } from './sections/ContactSection';

registerMotionPlugins();

const ORDERED_SECTIONS: SectionId[] = ['hero', 'work', 'impact', 'experience', 'contact'];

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
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const lenisRef = useRef<LenisController | null>(null);
  const activeSectionRef = useRef<SectionId>('hero');
  const scrollRafRef = useRef(0);
  const copyTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);

  const showToast = useCallback((tone: ToastMessage['tone'], text: string, durationMs = 3200) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    toastSeqRef.current += 1;
    setToast({ id: toastSeqRef.current, tone, text });
    if (durationMs > 0) {
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, durationMs);
    }
  }, []);

  useEffect(() => {
    const computeActiveSection = () => {
      scrollRafRef.current = 0;
      const anchorY = window.scrollY + window.innerHeight * 0.32;
      let current: SectionId = 'hero';
      for (const id of ORDERED_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= anchorY) {
          current = id;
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

    const controller = createLenisController(scheduleSync);
    lenisRef.current = controller;

    scheduleSync();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      if (scrollRafRef.current !== 0) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = 0;
      }
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      controller?.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleNavigate = useCallback((section: SectionId) => {
    const target = document.getElementById(section);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, section === 'hero' ? 0 : -72);
      return;
    }
    target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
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
      setEmailCopied(true);
      showToast('success', `Copied ${PROFILE.email}`);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setEmailCopied(false);
        copyTimerRef.current = null;
      }, 2400);
      return;
    }

    showToast('error', `Copy blocked — email: ${PROFILE.email}`, 0);
  }, [showToast]);

  const handleSwirlInk = useCallback(() => {
    if (prefersReducedMotion()) {
      showToast('success', 'Reduced motion is active — showing calm daylight wash', 3000);
      return;
    }
    triggerFluidBloom();
    showToast('success', 'Fluid ink swirled — move or click anywhere to play', 2400);
  }, [showToast]);

  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-cobalt focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Full-page interactive playable WebGL Fluid Ink background */}
      <ErrorBoundary
        fallback={
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 bg-paper"
          />
        }
      >
        <FluidInkCanvas />
      </ErrorBoundary>

      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenPalette={() => setPaletteOpen(true)}
        onCopyEmail={() => {
          void handleCopyEmail();
        }}
      />

      <main id="main-content" tabIndex={-1} className="relative z-10 outline-none">
        <HeroSection
          onExploreWork={() => handleNavigate('work')}
          onCopyEmail={() => {
            void handleCopyEmail();
          }}
          onSwirlInk={handleSwirlInk}
          emailCopied={emailCopied}
        />
        <WorkSection onInspectProject={setSelectedProject} />
        <ImpactSection />
        <ExperienceSection />
        <ContactSection
          onCopyEmail={() => {
            void handleCopyEmail();
          }}
          emailCopied={emailCopied}
        />
      </main>

      <SiteFooter />

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavigate}
        onInspectProject={setSelectedProject}
        onCopyEmail={() => {
          void handleCopyEmail();
        }}
        onSwirlInk={handleSwirlInk}
        onNotify={(message) => showToast('success', message, 2600)}
      />

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
