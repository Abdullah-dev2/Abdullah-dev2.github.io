import { ArrowDown, ArrowUpRight, Check, Copy, Mail, MessageCircleQuestion } from 'lucide-react';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { SCENE_COPY } from '../../data/explore';
import { PIPELINE_LAYERS } from '../../data/layers';
import { HEADLINE, PROFILE } from '../../data/profile';
import type { LayerId } from '../../data/types';
import type { CopyState } from '../../lib/hooks';
import type { NameLine } from '../../lib/latentField';
import { prefersReducedMotion } from '../../lib/motion';
import { canDrawParticles } from '../../lib/webgl';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { FieldCanvas, type FieldHandle } from './FieldCanvas';
import { LayerList } from './LayerList';
import { ScenePanel } from './ScenePanel';
import { StaticNetwork } from './StaticNetwork';

export interface HeroStageProps {
  copyState: CopyState;
  onCopyEmail: () => void;
  /** Apply the Work filter for a layer and move there. */
  onFilterLayer: (layerId: LayerId) => void;
  /** Open the "Ask about me" sheet. */
  onAsk: () => void;
}

type Stage = 'hero' | 'between' | 'net';

const TOTAL = PIPELINE_LAYERS.length;
/** Scroll progress through the pinned stage → name/network morph. */
const MORPH_FROM = 0.04;
const MORPH_SPAN = 0.42;
/** Where to park the scroll when something asks for the network. */
const NET_PROGRESS = 0.78;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 7000 → "7,000" without Intl (its first use costs a long task on slow phones). */
const withCommas = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/**
 * The first screen. The visitor's first look is the name, set huge; a moment
 * later it turns out to be made of particles that scatter under the pointer.
 * Scrolling carries the same particles from the name into a five-layer
 * network of the work, which can be opened layer by layer. Recruiters get
 * name, role, résumé, email and four proof numbers without scrolling at all.
 */
export function HeroStage({ copyState, onCopyEmail, onFilterLayer, onAsk }: HeroStageProps) {
  /** Whether the particle engine runs: off only without JS or if it fails. */
  const [engine, setEngine] = useState<'pending' | 'on' | 'off'>('pending');
  const [particles, setParticles] = useState(false);
  /** Who draws the name: the particles (from the first frame) or the DOM text. */
  const [nameBy, setNameBy] = useState<'pending' | 'particles' | 'dom'>('pending');
  const [count, setCount] = useState(0);
  const [stage, setStage] = useState<Stage>('hero');
  const [scene, setScene] = useState(0);
  const [visited, setVisited] = useState<number[]>([]);
  const [hovered, setHovered] = useState(-1);
  const [announcement, setAnnouncement] = useState('');

  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const fieldRef = useRef<FieldHandle | null>(null);
  const listRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const morphRef = useRef(0);
  const stageRef = useRef<Stage>('hero');
  const sceneRef = useRef(0);
  sceneRef.current = scene;
  const particlesRef = useRef(false);
  const celebrated = useRef(false);

  useEffect(() => {
    const ok = canDrawParticles();
    setEngine(ok ? 'on' : 'off');
    if (!ok) {
      setNameBy('dom');
      return;
    }
    // Never leave the first screen without a name for long.
    const t = window.setTimeout(() => setNameBy((v) => (v === 'pending' ? 'dom' : v)), 4000);
    return () => window.clearTimeout(t);
  }, []);

  // Scroll → progress through the pinned stage: drives the morph and the
  // cross-fade between the hero copy and the network copy (CSS reads --p).
  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;
    let raf = 0;
    let pinTop = 0;
    const measure = () => {
      pinTop = parseFloat(getComputedStyle(pin).top) || 0;
    };
    const update = () => {
      raf = 0;
      const distance = section.offsetHeight - pin.offsetHeight;
      const p = distance > 0 ? clamp01((pinTop - section.getBoundingClientRect().top) / distance) : 0;
      section.style.setProperty('--p', p.toFixed(4));
      const next: Stage = p < 0.2 ? 'hero' : p > 0.46 ? 'net' : 'between';
      if (stageRef.current !== next) {
        stageRef.current = next;
        setStage(next);
      }
      morphRef.current = clamp01((p - MORPH_FROM) / MORPH_SPAN);
      fieldRef.current?.setMorph(morphRef.current);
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
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Keep the engine in step with React state (also after a late boot).
  useEffect(() => {
    fieldRef.current?.setScene(scene);
  }, [scene]);

  useEffect(() => {
    if (visited.length === TOTAL && !celebrated.current) {
      celebrated.current = true;
      const t = window.setTimeout(() => fieldRef.current?.celebrate(), 1200);
      return () => window.clearTimeout(t);
    }
  }, [visited]);

  /** Scroll so the pinned stage shows the hero (0) or the network. */
  const scrollToProgress = useCallback((p: number) => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;
    const distance = section.offsetHeight - pin.offsetHeight;
    if (distance <= 0) return;
    const pinTop = parseFloat(getComputedStyle(pin).top) || 0;
    const top = section.getBoundingClientRect().top + window.scrollY - pinTop + distance * p;
    window.scrollTo({
      top,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, []);

  const measureName = useCallback((canvas: HTMLCanvasElement): NameLine[] | null => {
    const c = canvas.getBoundingClientRect();
    const lines: NameLine[] = [];
    for (const el of lineRefs.current) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width === 0 || r.height === 0) return null;
      lines.push({
        text: el.textContent ?? '',
        left: r.left - c.left,
        top: r.top - c.top,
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

  const openLayer = useCallback(
    (layer: number) => {
      setScene(layer + 1);
      setVisited((v) => (v.includes(layer) ? v : [...v, layer]));
      setAnnouncement(`${PIPELINE_LAYERS[layer].name} layer: ${SCENE_COPY[layer].title}`);
      if (stageRef.current !== 'net') scrollToProgress(NET_PROGRESS);
    },
    [scrollToProgress],
  );

  /**
   * A click on the particles: they scatter and form whatever comes next.
   * The name flies into the network; the network steps through the layers
   * (and after the last one, back to the whole network).
   */
  const advance = useCallback(() => {
    if (stageRef.current === 'hero') {
      scrollToProgress(NET_PROGRESS);
      return;
    }
    if (stageRef.current !== 'net') return;
    const current = sceneRef.current;
    if (current >= TOTAL) {
      setScene(0);
      setAnnouncement('Back to all layers.');
    } else {
      openLayer(current);
    }
  }, [openLayer, scrollToProgress]);

  // The Ask sheet can send the visitor to a layer.
  useEffect(() => {
    const onOpenLayer = (e: Event) => {
      const layer = (e as CustomEvent<number>).detail;
      if (typeof layer === 'number') openLayer(layer);
    };
    window.addEventListener('open-layer', onOpenLayer);
    return () => window.removeEventListener('open-layer', onOpenLayer);
  }, [openLayer]);

  const back = () => {
    const returnTo = listRefs.current[Math.max(0, scene - 1)];
    const focusWasInPanel = panelRef.current?.contains(document.activeElement) ?? false;
    setScene(0);
    setAnnouncement('Back to all layers.');
    if (focusWasInPanel) window.setTimeout(() => returnTo?.focus({ preventScroll: true }), 0);
  };

  const step = (dir: 1 | -1) => {
    const current = scene > 0 ? scene - 1 : dir > 0 ? -1 : TOTAL;
    const next = (current + dir + TOTAL) % TOTAL;
    openLayer(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape' && scene > 0) {
      e.preventDefault();
      back();
      return;
    }
    if (scene === 0 || (e.target as HTMLElement).closest('input, textarea')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  };

  // Keyboard users: focusing something in the half that is faded out
  // scrolls the stage to that half.
  const onHeroFocus = () => {
    if (stageRef.current !== 'hero') scrollToProgress(0);
  };
  const onNetFocus = (e: FocusEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) return;
    if (stageRef.current !== 'net') scrollToProgress(NET_PROGRESS);
  };

  const onListHover = useCallback((layer: number) => {
    setHovered(layer);
    fieldRef.current?.setFocus(layer);
  }, []);

  // The network's intro and layer list are invisible at load: their own
  // Suspense boundary lets React hydrate them after the first screen. The
  // element is memoised so hero re-renders do not force that early.
  const netIntro = useMemo(
    () => (
      <Suspense fallback={null}>
        <div className="row-start-1 lg:col-span-5 lg:row-start-2">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-accent sm:text-[13px]">What I build</p>
          <h2 className="mt-1.5 font-display text-[clamp(1.85rem,min(8.5vw,5.2svh),2.75rem)] font-bold leading-[0.95] tracking-[-0.04em] text-fg sm:mt-2 sm:text-[clamp(2.2rem,min(4.6vw,8svh),4.25rem)]">
            Data in.
            <br />
            Measured answers out.
          </h2>
          <p className="mt-2 max-w-[40ch] text-[13.5px] leading-snug text-fg-2 sm:mt-3 sm:text-base sm:leading-relaxed">
            Every system I ship runs through the same five layers. Pick one, or{' '}
            <span className="hidden sm:inline">click</span>
            <span className="sm:hidden">tap</span> the network to step through them.
          </p>
        </div>
        <div className="row-start-3 lg:col-span-5 lg:row-start-3 lg:mt-7">
          <LayerList visited={visited} hovered={hovered} buttonRefs={listRefs} onOpen={openLayer} onHover={onListHover} />
        </div>
      </Suspense>
    ),
    [visited, hovered, openLayer, onListHover],
  );

  // The SVG network sits in its own Suspense boundary so it hydrates last
  // (most visitors never see it). The element is memoised: a new element on
  // every hero re-render would force that boundary to hydrate at once.
  const fallbackLayer = scene > 0 ? scene - 1 : hovered;
  const fallback = useMemo(
    () => (
      <Suspense fallback={null}>
        <div className="w-full max-w-[640px]">
          <StaticNetwork activeLayer={fallbackLayer} />
        </div>
      </Suspense>
    ),
    [fallbackLayer],
  );
  const proof = HEADLINE;

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-name"
      data-stage={stage}
      data-particles={particles ? 'on' : 'off'}
      data-name={nameBy}
      onKeyDown={onKeyDown}
      className="hero-pin relative isolate"
    >
      <div ref={pinRef} className="hero-pin-inner">
        {/* The particles: name first, then the network and its scenes. */}
        <div data-print-hide="true" className="hero-canvas">
          <div
            aria-hidden="true"
            className="net-glow pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_70%_50%,rgba(255,106,43,0.07),transparent_70%)]"
          />
          {engine === 'on' ? (
            <ErrorBoundary fallback={null} onError={onFallback}>
              <FieldCanvas
                handleRef={fieldRef}
                panelOpen={scene > 0 && stage === 'net'}
                measureName={measureName}
                onNameReady={onNameReady}
                onIntro={onIntro}
                onSelect={openLayer}
                onAdvance={advance}
                onHover={setHovered}
                onFallback={onFallback}
              />
            </ErrorBoundary>
          ) : null}
        </div>

        {/* 1 · The hook: the name, the role, the way in. */}
        <div className="hero-layer" onFocus={onHeroFocus}>
          <div className="mx-auto flex h-full max-w-[1240px] flex-col px-4 pb-3.5 pt-3.5 sm:px-8 sm:pb-7 sm:pt-6 lg:pt-[max(1.5rem,5svh)]">
            <p
              className="rise flex items-center gap-2 text-[12.5px] text-fg-2 sm:text-sm"
              style={{ ['--d' as string]: '0ms' }}
            >
              <span aria-hidden="true" className="live-dot h-1.5 w-1.5 shrink-0 rounded-full bg-live" />
              {PROFILE.availabilityShort}
            </p>

            <div className="flex flex-1 flex-col justify-center py-2 sm:py-[max(0.75rem,2svh)]">
              <div className="grid items-end gap-x-12 gap-y-3 sm:gap-y-5 xl:grid-cols-[auto_minmax(0,1fr)]">
                <h1
                  id="hero-name"
                  className="hero-name font-display text-[clamp(2.85rem,min(19.5vw,10.5svh),5.25rem)] font-extrabold leading-[0.86] tracking-[-0.045em] text-fg sm:text-[clamp(5rem,min(15vw,21svh),13.5rem)]"
                >
                  <span
                    ref={(el) => {
                      lineRefs.current[0] = el;
                    }}
                    className="hero-name-line block w-max"
                  >
                    {PROFILE.firstName}
                  </span>{' '}
                  <span
                    ref={(el) => {
                      lineRefs.current[1] = el;
                    }}
                    className="hero-name-line block w-max"
                  >
                    {PROFILE.lastName}
                  </span>
                </h1>

                <div className="rise max-w-[34rem] xl:pb-[0.6rem]" style={{ ['--d' as string]: '80ms' }}>
                  <p className="text-[15.5px] leading-snug text-fg sm:text-xl sm:leading-snug">{PROFILE.heroRole}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-fg-2 sm:mt-2 sm:text-base">{PROFILE.heroValue}</p>
                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5 sm:mt-5 sm:gap-2">
                    <a
                      href={PROFILE.resumePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tap-target inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-bg transition-colors hover:bg-accent-soft sm:px-5"
                    >
                      View résumé
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <span className="inline-flex items-center gap-1.5 sm:gap-2">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="tap-target inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-bg/60 px-3.5 text-sm text-fg backdrop-blur-sm transition-colors hover:border-fg sm:gap-2 sm:px-4"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        Email me
                      </a>
                      <button
                        type="button"
                        onClick={onCopyEmail}
                        aria-label={copyState === 'copied' ? 'Email address copied' : 'Copy email address'}
                        title={copyState === 'copied' ? 'Copied' : 'Copy email address'}
                        className="tap-target inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line-strong)] bg-bg/60 text-fg backdrop-blur-sm transition-colors hover:border-fg"
                      >
                        {copyState === 'copied' ? (
                          <Check className="h-4 w-4 text-live" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </span>
                    <button
                      type="button"
                      onClick={onAsk}
                      className="tap-target inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line)] bg-bg/50 px-3.5 text-sm text-fg-2 backdrop-blur-sm transition-colors hover:border-[var(--line-strong)] hover:text-fg sm:border-transparent sm:bg-transparent sm:px-3 sm:backdrop-blur-none"
                    >
                      <MessageCircleQuestion className="h-4 w-4 text-accent" aria-hidden="true" />
                      Ask me anything
                    </button>
                  </div>
                </div>
              </div>

              <p
                aria-hidden="true"
                className={[
                  'hero-hint mt-2.5 text-[12px] text-fg-3 transition-opacity duration-700 sm:mt-4 sm:text-[13px]',
                  particles && count > 0 ? 'opacity-100' : 'opacity-0',
                ].join(' ')}
              >
                <span className="text-accent">✦</span>{' '}
                <span className="hidden sm:inline">
                  This name is drawn with {withCommas(count)} particles. Move your cursor through it, or click it.
                </span>
                <span className="sm:hidden">{withCommas(count)} particles · Tap the name to scatter it.</span>
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:gap-5 md:flex-row md:items-end md:justify-between md:gap-6">
              <a
                href="#work"
                onClick={(e) => {
                  if (stage !== 'hero') return;
                  e.preventDefault();
                  scrollToProgress(NET_PROGRESS);
                }}
                className="hero-scroll-mobile inline-flex min-h-8 items-center gap-2 self-start text-[12.5px] text-fg-3 transition-colors hover:text-fg md:hidden"
              >
                <ArrowDown className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Scroll: watch it become a network
              </a>
              <ul
                id="impact"
                aria-label="Measured impact"
                className="rise grid flex-1 grid-cols-2 gap-x-4 gap-y-2.5 sm:gap-x-6 sm:gap-y-3 lg:grid-cols-4 lg:gap-x-10"
                style={{ ['--d' as string]: '160ms' }}
              >
                {proof.map((m, i) => (
                  <li key={m.label} className={i > 1 ? 'hidden lg:block' : ''}>
                    <a href={m.href ?? '#work'} className="group block border-t border-[var(--line-strong)] pt-2 sm:pt-2.5">
                      <span className="block font-display text-[clamp(1.25rem,5vw,1.6rem)] font-semibold leading-none tracking-[-0.03em] text-fg tabular transition-colors group-hover:text-accent sm:text-[clamp(1.35rem,2.3vw,2rem)]">
                        {m.display}
                      </span>
                      <span className="mt-1 block text-[12px] leading-snug text-fg-2 sm:mt-1.5 sm:text-[13px]">{m.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href="#work"
                onClick={(e) => {
                  if (stage !== 'hero') return;
                  e.preventDefault();
                  scrollToProgress(NET_PROGRESS);
                }}
                className="scroll-cue hidden shrink-0 items-center gap-3 text-[13px] text-fg-3 transition-colors hover:text-fg md:flex"
              >
                <span className="scroll-cue-line" aria-hidden="true" />
                Scroll: watch it become a network
              </a>
            </div>
          </div>
        </div>

        {/* 2 · The network: what he builds, layer by layer. */}
        <div className="net-layer" onFocus={onNetFocus}>
          <div className="mx-auto grid h-full max-w-[1240px] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] px-4 pb-3.5 pt-3.5 sm:px-8 sm:pb-7 sm:pt-5 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_auto_auto_minmax(0,1fr)] lg:gap-x-8 lg:py-8">
            {scene === 0 ? (
              netIntro
            ) : (
              <div
                ref={panelRef}
                className="row-start-3 max-h-[56svh] overflow-y-auto overscroll-contain rounded-2xl border border-[var(--line-strong)] bg-bg/90 p-3.5 backdrop-blur-md [scrollbar-width:thin] sm:p-5 lg:col-span-5 lg:row-span-2 lg:row-start-2 lg:max-h-none lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
              >
                <ScenePanel layer={scene - 1} onBack={back} onOpen={openLayer} onStep={step} onFilter={onFilterLayer} />
              </div>
            )}

            {/* No JS (or the engine failed): the same network, drawn in SVG. */}
            <div
              className={[
                'row-start-2 flex items-center justify-center py-4 lg:col-span-7 lg:col-start-6 lg:row-span-4 lg:row-start-1',
                engine === 'on' ? 'hidden' : engine === 'pending' ? 'nojs-only' : '',
              ].join(' ')}
            >
              {fallback}
            </div>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
