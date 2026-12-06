import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BootPreloader } from './components/chrome/BootPreloader';
import { CaseStudyDrawer } from './components/chrome/CaseStudyDrawer';
import { ChapterRail } from './components/chrome/ChapterRail';
import { CommandPalette } from './components/chrome/CommandPalette';
import { CustomCursor } from './components/chrome/CustomCursor';
import { Navbar } from './components/chrome/Navbar';
import {
  CHAPTERS,
  PROFILE,
  type ChapterId,
  type FeaturedSystem,
  type SimulatorId,
} from './data/portfolio';
import { soundEngine } from './lib/audio';
import {
  createLenisController,
  prefersReducedMotion,
  registerMotionPlugins,
  type LenisController,
} from './lib/motion';
import { ContactSection } from './sections/ContactSection';
import { HeroSection } from './sections/HeroSection';
import { MoreWorkSection } from './sections/MoreWorkSection';
import { SystemsSection } from './sections/SystemsSection';
import { TimelineSection } from './sections/TimelineSection';

registerMotionPlugins();

function copyTextFallback(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  let ok = false;
  try {
    textarea.select();
    ok =
      typeof document.execCommand === 'function'
        ? document.execCommand('copy')
        : false;
  } catch {
    ok = false;
  } finally {
    textarea.remove();
  }
  return ok;
}

export default function App() {
  const [bootReady, setBootReady] = useState(false);
  const [activeChapter, setActiveChapter] = useState<ChapterId>('hero');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [inspectedSystem, setInspectedSystem] = useState<FeaturedSystem | null>(
    null
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    soundEngine.isEnabled()
  );
  const [emailCopied, setEmailCopied] = useState(false);
  const [activeSimulatorTrigger, setActiveSimulatorTrigger] = useState<
    Partial<Record<SimulatorId, number>>
  >({});

  const lenisRef = useRef<LenisController | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    const controller = createLenisController((lenis) => {
      const nextProgress = Number.isFinite(lenis.progress)
        ? Math.max(0, Math.min(1, lenis.progress))
        : 0;
      setScrollProgress(nextProgress);
    });
    lenisRef.current = controller;

    const measureScrollState = () => {
      rafIdRef.current = null;
      const docEl = document.documentElement;
      const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
      const currentY = window.scrollY;
      const progress =
        maxScroll > 0 ? Math.max(0, Math.min(1, currentY / maxScroll)) : 0;

      setScrollProgress(progress);

      if (currentY <= 24) {
        setActiveChapter('hero');
        return;
      }
      if (maxScroll > 0 && currentY >= maxScroll - 24) {
        setActiveChapter('contact');
        return;
      }

      // Single read pass over section rects to prevent layout thrashing
      const thresholdY = window.innerHeight * 0.42;
      let resolved: ChapterId = 'hero';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= thresholdY) {
          resolved = ch.id;
        }
      }
      setActiveChapter(resolved);
    };

    const scheduleMeasure = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(measureScrollState);
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.target.id) {
              const id = entry.target.id as ChapterId;
              if (CHAPTERS.some((ch) => ch.id === id)) {
                setActiveChapter(id);
              }
            }
          }
        },
        {
          rootMargin: '-38% 0px -48% 0px',
          threshold: 0,
        }
      );

      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el) {
          observer.observe(el);
        }
      }
    }

    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      observer?.disconnect();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      controller?.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleBootComplete = useCallback(() => {
    setBootReady(true);
    if (!prefersReducedMotion()) {
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }
  }, []);

  const handleNavigate = useCallback((chapterId: ChapterId) => {
    setInspectedSystem(null);
    setActiveChapter(chapterId);

    const targetEl = document.getElementById(chapterId);
    if (!targetEl) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetEl, { offset: 0 });
      return;
    }

    targetEl.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  const handleCopyEmail = useCallback(async () => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PROFILE.email);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      copyTextFallback(PROFILE.email);
    }

    soundEngine.playConfirm();
    setEmailCopied(true);

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setEmailCopied(false);
      copyTimerRef.current = null;
    }, 2400);
  }, []);

  const handleInspectSystem = useCallback((system: FeaturedSystem) => {
    setInspectedSystem(system);
    setActiveSimulatorTrigger((prev) => ({
      ...prev,
      [system.simulatorId]: (prev[system.simulatorId] ?? 0) + 1,
    }));
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = soundEngine.toggle();
    setSoundEnabled(next);
  }, []);

  const handleOpenPalette = useCallback(() => {
    setPaletteOpen(true);
  }, []);

  const handleClosePalette = useCallback(() => {
    setPaletteOpen(false);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setInspectedSystem(null);
  }, []);

  const handleExploreSystems = useCallback(() => {
    handleNavigate('systems');
  }, [handleNavigate]);

  return (
    <div className="min-h-screen bg-void text-bone">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:border focus:border-signal focus:bg-void focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-bone"
      >
        Skip to main content
      </a>

      <BootPreloader onComplete={handleBootComplete} />
      <CustomCursor />

      <Navbar
        onOpenPalette={handleOpenPalette}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onNavigate={handleNavigate}
        activeChapter={activeChapter}
      />

      <ChapterRail
        activeChapter={activeChapter}
        progress={scrollProgress}
        onSelectChapter={handleNavigate}
      />

      <main
        id="main-content"
        data-boot-ready={bootReady ? 'true' : 'false'}
        tabIndex={-1}
        className="outline-none"
      >
        <HeroSection
          onExploreSystems={handleExploreSystems}
          onOpenPalette={handleOpenPalette}
        />

        <SystemsSection
          onInspectSystem={handleInspectSystem}
          activeSimulatorTrigger={activeSimulatorTrigger}
        />

        <MoreWorkSection />

        <TimelineSection />

        <ContactSection
          onCopyEmail={handleCopyEmail}
          emailCopied={emailCopied}
          onOpenPalette={handleOpenPalette}
        />
      </main>

      <CommandPalette
        isOpen={paletteOpen}
        onClose={handleClosePalette}
        onNavigate={handleNavigate}
        onInspectSystem={handleInspectSystem}
        onCopyEmail={handleCopyEmail}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <CaseStudyDrawer system={inspectedSystem} onClose={handleCloseDrawer} />
    </div>
  );
}
