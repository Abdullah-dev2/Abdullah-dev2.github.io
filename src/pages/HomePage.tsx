import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WORK_ITEMS } from '../data/caseStudies';
import type { GlossaryKey } from '../data/glossary';
import { PIPELINE_LAYERS } from '../data/layers';
import { PROFILE } from '../data/profile';
import type { FilterValue } from '../data/types';
import type { CopyState } from '../lib/hooks';
import type { NameLine } from '../lib/latentField';
import { prefersReducedMotion } from '../lib/motion';
import { canDrawParticles } from '../lib/webgl';
import { FieldCanvas, type FieldHandle, type StageMode } from '../components/stage/FieldCanvas';
import { HeroStage, type HeroStageState } from '../components/stage/HeroStage';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { About } from '../sections/About';
import { Contact } from '../sections/Contact';
import { Work } from '../sections/Work';

const ProjectDrawer = lazy(() =>
  import('../components/case/ProjectDrawer').then((m) => ({ default: m.ProjectDrawer })),
);

export interface HomePageProps {
  copyState: CopyState;
  onCopyEmail: () => void;
  onOpenAsk: () => void;
}

type ShowcaseView = 'hero' | 'between' | 'work';

const WORK_START_SP = 0.17;
const WORK_SPAN_SP = 0.83;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function updateUrlLayer(value: FilterValue) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (value === 'all') {
    url.searchParams.delete('layer');
  } else {
    url.searchParams.set('layer', value);
  }
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
}

export function HomePage({ copyState, onCopyEmail, onOpenAsk }: HomePageProps) {
  const [engine, setEngine] = useState<'pending' | 'on' | 'off'>('pending');
  const [particles, setParticles] = useState(false);
  const [nameBy, setNameBy] = useState<'pending' | 'particles' | 'dom'>('pending');
  const [count, setCount] = useState(0);
  const [stage, setStage] = useState<HeroStageState>('hero');
  const [view, setView] = useState<ShowcaseView>('hero');
  const [stageMode, setStageMode] = useState<StageMode>('cockpit');

  const [activeScene, setActiveScene] = useState(0);
  const [activeLayer, setActiveLayer] = useState<FilterValue>('all');
  const [hoveredLayer, setHoveredLayer] = useState(-1);
  const [focusRequestCount, setFocusRequestCount] = useState(0);

  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const fieldRef = useRef<FieldHandle | null>(null);

  const stageRef = useRef<HeroStageState>('hero');
  const viewRef = useRef<ShowcaseView>('hero');
  const stageModeRef = useRef<StageMode>('cockpit');
  const activeSceneRef = useRef(0);
  activeSceneRef.current = activeScene;
  const activeLayerRef = useRef<FilterValue>('all');
  activeLayerRef.current = activeLayer;
  const morphRef = useRef(0);
  const ambientRef = useRef(0);
  const particlesRef = useRef(false);
  const drawerPushedRef = useRef(false);

  // Temporary lock while smooth-scrolling to a clicked project so intermediate scenes don't flash.
  const lockSceneRef = useRef<number | null>(null);
  const lockUntilRef = useRef(0);

  const getOrderedStops = useCallback((layer: FilterValue): number[] => {
    const matching = WORK_ITEMS.filter((w) => layer === 'all' || w.layers.includes(layer)).map((w) => w.scene);
    return [0, ...(matching.length > 0 ? matching : WORK_ITEMS.map((w) => w.scene))];
  }, []);

  const orderedStops = useMemo(() => getOrderedStops(activeLayer), [activeLayer, getOrderedStops]);

  useEffect(() => {
    const ok = canDrawParticles();
    setEngine(ok ? 'on' : 'off');
    if (!ok) {
      setNameBy('dom');
      return;
    }
    const t = window.setTimeout(() => setNameBy((v) => (v === 'pending' ? 'dom' : v)), 4000);
    return () => window.clearTimeout(t);
  }, []);

  const measureName = useCallback((canvas: HTMLCanvasElement): NameLine[] | null => {
    const cRect = canvas.getBoundingClientRect();
    const lines: NameLine[] = [];
    for (const el of lineRefs.current) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width === 0 || r.height === 0) return null;
      lines.push({
        text: el.textContent ?? '',
        left: r.left - cRect.left,
        top: r.top - cRect.top,
        height: r.height,
        font: `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
        letterSpacing: parseFloat(cs.letterSpacing) || 0,
      });
    }
    return lines;
  }, []);

  const onNameReady = useCallback((built: boolean, n: number) => {
    setNameBy(built ? 'particles' : 'dom');
    if (!built) return;
    setCount(n);
    fieldRef.current?.setMorph(morphRef.current);
    fieldRef.current?.setAmbient(ambientRef.current);
  }, []);

  const onIntro = useCallback((p: number) => {
    if (p >= 0.55 && !particlesRef.current) {
      particlesRef.current = true;
      setParticles(true);
    }
  }, []);

  const onFallback = useCallback(() => {
    particlesRef.current = false;
    setParticles(false);
    setNameBy('dom');
    setEngine('off');
  }, []);

  /** Smoothly scrolls the sticky showcase to the exact scroll band for `targetScene` (0..8). */
  const scrollToScene = useCallback(
    (targetScene: number, instantScroll = false) => {
      const showcase = showcaseRef.current;
      const pin = pinRef.current;
      setActiveScene(targetScene);
      if (targetScene === 0) {
        setAnnouncement('6-layer pipeline network overview');
      } else {
        const item = WORK_ITEMS[targetScene - 1];
        if (item) setAnnouncement(`${item.title}: ${item.plain}`);
      }
      if (!showcase || !pin) return;
      const distance = showcase.offsetHeight - pin.offsetHeight;
      if (distance <= 0) return;

      const stops = getOrderedStops(activeLayerRef.current);
      const stopIdx = Math.max(0, stops.indexOf(targetScene));
      const targetSp = WORK_START_SP + ((stopIdx + 0.45) / stops.length) * WORK_SPAN_SP;

      const pinTop = parseFloat(getComputedStyle(pin).top) || 0;
      const top = showcase.getBoundingClientRect().top + window.scrollY - pinTop + distance * targetSp;
      const immediate = instantScroll || prefersReducedMotion();
      lockSceneRef.current = targetScene;
      lockUntilRef.current = performance.now() + (immediate ? 80 : 750);

      if (typeof window.scrollTo === 'function') {
        window.scrollTo({ top: Math.max(0, top), behavior: immediate ? 'auto' : 'smooth' });
      }
    },
    [getOrderedStops],
  );

  const scrollToHero = useCallback(() => {
    lockSceneRef.current = 0;
    lockUntilRef.current = performance.now() + 650;
    setActiveScene(0);
    if (typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }, []);

  const scrollToElement = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  // Scroll listener: drives Name -> Network morph, steps through all visible project scenes, and fades to ambient at #about.
  useEffect(() => {
    const showcase = showcaseRef.current;
    const pin = pinRef.current;
    if (!showcase || !pin) return;
    let raf = 0;
    let pinTop = 0;
    const measure = () => {
      pinTop = parseFloat(getComputedStyle(pin).top) || 0;
    };

    const update = () => {
      raf = 0;
      const distance = showcase.offsetHeight - pin.offsetHeight;
      const sp = distance > 0 ? clamp01((pinTop - showcase.getBoundingClientRect().top) / distance) : 0;
      showcase.style.setProperty('--sp', sp.toFixed(4));

      const morph = clamp01((sp - 0.02) / 0.15);
      morphRef.current = morph;
      fieldRef.current?.setMorph(morph);

      const nextStage: HeroStageState = sp < 0.06 ? 'hero' : sp > 0.16 ? 'net' : 'between';
      if (stageRef.current !== nextStage) {
        stageRef.current = nextStage;
        setStage(nextStage);
      }

      const nextView: ShowcaseView = sp < 0.10 ? 'hero' : sp > 0.14 ? 'work' : 'between';
      if (viewRef.current !== nextView) {
        viewRef.current = nextView;
        setView(nextView);
      }

      const now = performance.now();
      if (now >= lockUntilRef.current) {
        lockSceneRef.current = null;
        if (sp < 0.14) {
          if (activeSceneRef.current !== 0) setActiveScene(0);
        } else if (sp >= WORK_START_SP - 0.02) {
          const stops = getOrderedStops(activeLayerRef.current);
          const norm = clamp01((sp - WORK_START_SP) / WORK_SPAN_SP);
          const idx = Math.min(stops.length - 1, Math.floor(norm * stops.length));
          const target = stops[idx] ?? 0;
          if (activeSceneRef.current !== target) {
            setActiveScene(target);
          }
        }
      }

      const aboutEl = document.getElementById('about');
      if (aboutEl) {
        const aTop = aboutEl.getBoundingClientRect().top;
        const vh = Math.max(1, window.innerHeight);
        const amb = clamp01((vh * 0.85 - aTop) / (vh * 0.5));
        ambientRef.current = amb;
        fieldRef.current?.setAmbient(amb);

        const nextMode: StageMode = amb > 0.55 ? 'ambient' : 'cockpit';
        if (stageModeRef.current !== nextMode) {
          stageModeRef.current = nextMode;
          setStageMode(nextMode);
          fieldRef.current?.setScene(nextMode === 'ambient' ? 0 : activeSceneRef.current);
        }
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();

    if (window.location.hash === '#work') {
      window.setTimeout(() => scrollToScene(0, true), 0);
    } else if (window.location.hash === '#about' || window.location.hash === '#contact') {
      const targetId = window.location.hash.slice(1);
      window.setTimeout(() => scrollToElement(targetId), 40);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [getOrderedStops, scrollToElement, scrollToScene]);

  useEffect(() => {
    if (stageModeRef.current === 'cockpit') {
      fieldRef.current?.setScene(activeScene);
    }
  }, [activeScene]);

  const handleChangeLayer = useCallback(
    (value: FilterValue) => {
      activeLayerRef.current = value;
      setActiveLayer(value);
      updateUrlLayer(value);
      const idx = value === 'all' ? -1 : PIPELINE_LAYERS.findIndex((l) => l.id === value);
      fieldRef.current?.setFocus(idx);
      if (viewRef.current !== 'hero') {
        const nextStops = getOrderedStops(value);
        const keepScene = nextStops.includes(activeSceneRef.current) ? activeSceneRef.current : 0;
        window.requestAnimationFrame(() => scrollToScene(keepScene, true));
      }
    },
    [getOrderedStops, scrollToScene],
  );

  const handleHoverLayer = useCallback(
    (idx: number) => {
      setHoveredLayer(idx);
      const fallbackIdx = activeLayer === 'all' ? -1 : PIPELINE_LAYERS.findIndex((l) => l.id === activeLayer);
      fieldRef.current?.setFocus(idx >= 0 ? idx : fallbackIdx);
    },
    [activeLayer],
  );

  // Clicking a column on the 3D neural network filters Work to that layer.
  const handleCanvasSelectLayer = useCallback(
    (layerIdx: number) => {
      const layer = PIPELINE_LAYERS[layerIdx];
      if (!layer) return;
      const next: FilterValue = activeLayer === layer.id ? 'all' : layer.id;
      handleChangeLayer(next);
      fieldRef.current?.fire();
      if (viewRef.current === 'hero') scrollToScene(0);
      setAnnouncement(next === 'all' ? 'Showing all pipeline layers' : `Filtered by ${layer.name} layer`);
    },
    [activeLayer, handleChangeLayer, scrollToScene],
  );

  // Clicking empty background ONLY jumps from the Hero name into Work; inside Work it never accidentally skips projects.
  const handleCanvasAdvance = useCallback(() => {
    if (viewRef.current === 'hero') {
      scrollToScene(0);
    }
  }, [scrollToScene]);

  // Slide-over Project Spec Drawer + clean /work/<slug>/ history stack (no Back-button loop)
  const handleOpenStudy = useCallback((slug: string) => {
    const item = WORK_ITEMS.find((w) => w.id === slug);
    if (item) {
      lockSceneRef.current = item.scene;
      lockUntilRef.current = performance.now() + 500;
      setActiveScene(item.scene);
      document.title = `${item.title} — ${PROFILE.name}`;
    }
    setDrawerMounted(true);
    setOpenSlug(slug);
    if (typeof window !== 'undefined' && window.location.pathname !== `/work/${slug}/`) {
      window.history.pushState({ drawerSlug: slug }, '', `/work/${slug}/`);
      drawerPushedRef.current = true;
    }
  }, []);

  const handleSwitchDrawerSlug = useCallback((slug: string) => {
    const item = WORK_ITEMS.find((w) => w.id === slug);
    if (item) {
      lockSceneRef.current = item.scene;
      lockUntilRef.current = performance.now() + 500;
      setActiveScene(item.scene);
      document.title = `${item.title} — ${PROFILE.name}`;
    }
    setOpenSlug(slug);
    if (typeof window !== 'undefined') {
      window.history.replaceState({ drawerSlug: slug }, '', `/work/${slug}/`);
    }
  }, []);

  const handleCloseStudy = useCallback(() => {
    document.title = `${PROFILE.name} — ${PROFILE.role}`;
    setOpenSlug(null);
    if (typeof window !== 'undefined') {
      const state = window.history.state as { drawerSlug?: string } | null;
      if (drawerPushedRef.current && state?.drawerSlug) {
        drawerPushedRef.current = false;
        window.history.back();
      } else if (window.location.pathname.startsWith('/work/')) {
        drawerPushedRef.current = false;
        window.history.replaceState(null, '', `/${window.location.search}#work`);
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const m = window.location.pathname.match(/^\/work\/([^/]+)\/?$/);
      if (m) {
        const slug = m[1];
        const item = WORK_ITEMS.find((w) => w.id === slug);
        if (item) {
          setActiveScene(item.scene);
          document.title = `${item.title} — ${PROFILE.name}`;
        }
        drawerPushedRef.current = true;
        setDrawerMounted(true);
        setOpenSlug(slug);
      } else {
        drawerPushedRef.current = false;
        document.title = `${PROFILE.name} — ${PROFILE.role}`;
        setOpenSlug(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSelectHeroProject = useCallback(
    (slug: string) => {
      const item = WORK_ITEMS.find((w) => w.id === slug);
      if (item) scrollToScene(item.scene);
    },
    [scrollToScene],
  );

  // TopBar navigation & deep links.
  useEffect(() => {
    const onNavSection = (e: Event) => {
      const section = (e as CustomEvent<string>).detail;
      setOpenSlug(null);
      if (window.location.pathname.startsWith('/work/')) {
        drawerPushedRef.current = false;
        document.title = `${PROFILE.name} — ${PROFILE.role}`;
        window.history.replaceState(null, '', `/${window.location.search}`);
      }
      if (section === 'top') scrollToHero();
      else if (section === 'work') scrollToScene(0);
      else if (section === 'about' || section === 'contact') scrollToElement(section);
    };
    const onOpenLayer = (e: Event) => {
      const idx = (e as CustomEvent<number>).detail;
      const layer = typeof idx === 'number' ? PIPELINE_LAYERS[idx] : undefined;
      if (!layer) return;
      handleChangeLayer(layer.id);
      fieldRef.current?.fire();
      window.requestAnimationFrame(() => {
        scrollToScene(0);
        setFocusRequestCount((n) => n + 1);
      });
    };
    const onOpenStudy = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      if (typeof slug === 'string') handleOpenStudy(slug);
    };

    window.addEventListener('nav-section', onNavSection);
    window.addEventListener('open-layer', onOpenLayer);
    window.addEventListener('open-study', onOpenStudy);
    return () => {
      window.removeEventListener('nav-section', onNavSection);
      window.removeEventListener('open-layer', onOpenLayer);
      window.removeEventListener('open-study', onOpenStudy);
    };
  }, [handleChangeLayer, handleOpenStudy, scrollToElement, scrollToHero, scrollToScene]);

  const handleFilterSkillLayer = useCallback(
    (layerIdx: number) => {
      const layer = PIPELINE_LAYERS[layerIdx];
      if (!layer) return;
      handleChangeLayer(layer.id);
      fieldRef.current?.fire();
      window.requestAnimationFrame(() => {
        scrollToScene(0);
        setFocusRequestCount((n) => n + 1);
      });
    },
    [handleChangeLayer, scrollToScene],
  );

  const usedTerms = new Set<GlossaryKey>();

  return (
    <>
      {engine === 'on' ? (
        <ErrorBoundary fallback={null} onError={onFallback}>
          <FieldCanvas
            handleRef={fieldRef}
            mode={stageMode}
            measureName={measureName}
            onNameReady={onNameReady}
            onIntro={onIntro}
            onSelect={handleCanvasSelectLayer}
            onAdvance={handleCanvasAdvance}
            onHover={setHoveredLayer}
            onFallback={onFallback}
          />
        </ErrorBoundary>
      ) : null}

      {/* Unified sticky scroll-and-click showcase: Hero Name -> 6-Layer Network -> 8 Living Projects */}
      <div
        id="showcase"
        ref={showcaseRef}
        data-view={view}
        style={
          activeLayer === 'all'
            ? undefined
            : { ['--run' as string]: `${Math.max(115, 55 + orderedStops.length * 32)}svh` }
        }
        className="showcase-pin relative"
      >
        <div ref={pinRef} className="showcase-pin-inner">
          <HeroStage
            sectionRef={heroRef}
            lineRefs={lineRefs}
            stage={stage}
            particles={particles}
            nameBy={nameBy}
            count={count}
            copyState={copyState}
            onCopyEmail={onCopyEmail}
            onAsk={onOpenAsk}
            onJumpToWork={() => scrollToScene(0)}
            onSelectProjectSlug={handleSelectHeroProject}
            onFocusSection={() => {
              if (viewRef.current !== 'hero') scrollToHero();
            }}
          />

          <Work
            activeScene={activeScene}
            onSelectScene={(scene) => scrollToScene(scene)}
            activeLayer={activeLayer}
            onChangeLayer={handleChangeLayer}
            hoveredLayer={hoveredLayer}
            onHoverLayer={handleHoverLayer}
            onOpenStudy={handleOpenStudy}
            onSkipToAbout={() => scrollToElement('about')}
            onFocusSection={() => {
              if (viewRef.current === 'hero') scrollToScene(activeSceneRef.current);
            }}
            focusRequestCount={focusRequestCount}
            engineState={engine}
            usedTerms={usedTerms}
          />
        </div>
      </div>

      <About
        usedTerms={usedTerms}
        onOpenStudy={handleOpenStudy}
        onFilterLayer={handleFilterSkillLayer}
      />

      <Contact copyState={copyState} onCopyEmail={onCopyEmail} />

      {drawerMounted ? (
        <Suspense fallback={null}>
          <ProjectDrawer
            slug={openSlug}
            onClose={handleCloseStudy}
            onSelectSlug={handleSwitchDrawerSlug}
          />
        </Suspense>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}
