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
import { ContactSection, SiteFooter } from './sections/ContactSection';
import { HeroSection } from './sections/HeroSection';
import { MoreWorkSection } from './sections/MoreWorkSection';
import { SystemsSection } from './sections/SystemsSection';
import { TimelineSection } from './sections/TimelineSection';

registerMotionPlugins();

function copyTextFallback(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const previousActive = document.activeElement as HTMLElement | null;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  let ok = false;
  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    if (typeof textarea.setSelectionRange === 'function') {
      textarea.setSelectionRange(0, text.length);
    }
    ok =
      typeof document.execCommand === 'function'
        ? document.execCommand('copy')
        : false;
  } catch {
    ok = false;
  } finally {
    textarea.remove();
    if (
      previousActive &&
      previousActive !== textarea &&
      typeof previousActive.focus === 'function'
    ) {
      previousActive.focus({ preventScroll: true });
    }
  }
  return ok;
}

export default function App() {
  const [bootReady, setBootReady] = useState(false);
  const [activeChapter, setActiveChapter] = useState<ChapterId>('hero');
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

  const activeChapterRef = useRef<ChapterId>('hero');
  const lenisRef = useRef<LenisController | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const scrollRafIdRef = useRef<number | null>(null);
  const bootRafIdRef = useRef<number | null>(null);

  const commitActiveChapter = useCallback((next: ChapterId) => {
    if (activeChapterRef.current === next) return;
    activeChapterRef.current = next;
    setActiveChapter(next);
  }, []);

  useEffect(() => {
    const syncActiveChapter = () => {
      scrollRafIdRef.current = null;
      const docEl = document.documentElement;
      const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
      const currentY = window.scrollY;

      if (currentY <= 24) {
        commitActiveChapter('hero');
        return;
      }
      if (maxScroll > 0 && currentY >= maxScroll - 24) {
        commitActiveChapter('contact');
        return;
      }

      // Single read pass over chapter section offsets to prevent layout thrashing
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
      commitActiveChapter(resolved);
    };

    const scheduleChapterSync = () => {
      if (scrollRafIdRef.current !== null) return;
      scrollRafIdRef.current = window.requestAnimationFrame(syncActiveChapter);
    };

    const controller = createLenisController(() => {
      scheduleChapterSync();
    });
    lenisRef.current = controller;

    window.addEventListener('scroll', scheduleChapterSync, { passive: true });
    window.addEventListener('resize', scheduleChapterSync, { passive: true });
    scheduleChapterSync();

    return () => {
      window.removeEventListener('scroll', scheduleChapterSync);
      window.removeEventListener('resize', scheduleChapterSync);
      if (scrollRafIdRef.current !== null) {
        window.cancelAnimationFrame(scrollRafIdRef.current);
        scrollRafIdRef.current = null;
      }
      controller?.destroy();
      lenisRef.current = null;
    };
  }, [commitActiveChapter]);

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
        copyTimerRef.current = null;
      }
      if (bootRafIdRef.current !== null) {
        window.cancelAnimationFrame(bootRafIdRef.current);
        bootRafIdRef.current = null;
      }
    };
  }, []);

  const handleBootComplete = useCallback(() => {
    setBootReady(true);
    if (!prefersReducedMotion() && typeof window !== 'undefined') {
      if (bootRafIdRef.current !== null) {
        window.cancelAnimationFrame(bootRafIdRef.current);
      }
      bootRafIdRef.current = window.requestAnimationFrame(() => {
        bootRafIdRef.current = null;
        ScrollTrigger.refresh();
      });
    }
  }, []);

  const handleNavigate = useCallback(
    (chapterId: ChapterId) => {
      setInspectedSystem(null);
      commitActiveChapter(chapterId);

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
    },
    [commitActiveChapter]
  );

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
      copied = copyTextFallback(PROFILE.email);
    }

    if (!copied) {
      return;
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
        />
      </main>

      <SiteFooter onOpenPalette={handleOpenPalette} />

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
