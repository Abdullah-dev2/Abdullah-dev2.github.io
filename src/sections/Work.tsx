import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Layers, Sparkles, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, type KeyboardEvent, type MouseEvent, type TouchEvent } from 'react';
import { WORK_ITEMS, type WorkItem } from '../data/caseStudies';
import type { GlossaryKey } from '../data/glossary';
import { PIPELINE_LAYERS } from '../data/layers';
import type { FilterValue, LayerId } from '../data/types';
import { StaticNetwork } from '../components/stage/StaticNetwork';
import { TextWithTerms } from '../components/TextWithTerms';

export interface WorkProps {
  activeScene: number;
  onSelectScene: (scene: number) => void;
  activeLayer: FilterValue;
  onChangeLayer: (layer: FilterValue) => void;
  hoveredLayer: number;
  onHoverLayer: (layerIndex: number) => void;
  onOpenStudy: (slug: string) => void;
  onSkipToAbout?: () => void;
  onFocusSection?: () => void;
  focusRequestCount: number;
  engineState: 'pending' | 'on' | 'off';
  usedTerms: Set<GlossaryKey>;
}

const VALID_LAYERS = new Set<LayerId>(['data', 'embeddings', 'models', 'agents', 'evaluation', 'production']);

function isModifiedClick(e: MouseEvent<HTMLAnchorElement>): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
}

function LayerDots({ layers }: { layers: LayerId[] }) {
  return (
    <ul className="flex items-center gap-1" aria-label="Pipeline layers">
      {layers.map((id) => {
        const meta = PIPELINE_LAYERS.find((l) => l.id === id);
        if (!meta) return null;
        return (
          <li key={id} className="inline-flex items-center" title={meta.name}>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.cssColor }} />
            <span className="sr-only">{meta.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

function byline(item: Pick<WorkItem, 'org' | 'client' | 'period'>) {
  return [item.org, item.client, item.period].filter(Boolean).join(' · ');
}

export function Work({
  activeScene,
  onSelectScene,
  activeLayer,
  onChangeLayer,
  hoveredLayer,
  onHoverLayer,
  onOpenStudy,
  onSkipToAbout,
  onFocusSection,
  focusRequestCount,
  engineState,
  usedTerms,
}: WorkProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const pillBarRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get('layer') as LayerId | null;
    if (initial && VALID_LAYERS.has(initial)) {
      onChangeLayer(initial);
    }
  }, [onChangeLayer]);

  useEffect(() => {
    if (focusRequestCount > 0) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [focusRequestCount]);

  // Keep the active mobile top pill scrolled into view as vertical scroll steps through scenes.
  useEffect(() => {
    const bar = pillBarRef.current;
    if (!bar) return;
    const btn = bar.querySelector<HTMLElement>(`[data-pill-scene="${activeScene}"]`);
    if (!btn) return;
    const targetLeft = Math.max(0, btn.offsetLeft - (bar.clientWidth - btn.offsetWidth) / 2);
    if (typeof bar.scrollTo === 'function') {
      bar.scrollTo({ left: targetLeft, behavior: 'smooth' });
    } else {
      bar.scrollLeft = targetLeft;
    }
  }, [activeScene]);

  const matches = useCallback(
    (layers: LayerId[]) => activeLayer === 'all' || layers.includes(activeLayer),
    [activeLayer],
  );

  const visibleItems = useMemo(() => WORK_ITEMS.filter((item) => matches(item.layers)), [matches]);
  const spotlight = useMemo(() => WORK_ITEMS.filter((w) => w.tier === 'spotlight'), []);
  const moreBuilds = useMemo(() => WORK_ITEMS.filter((w) => w.tier === 'more'), []);
  const hasVisibleMore = useMemo(() => moreBuilds.some((m) => matches(m.layers)), [moreBuilds, matches]);

  const activeItem = activeScene > 0 ? WORK_ITEMS[activeScene - 1] : undefined;
  const activeFilterIdx = activeLayer === 'all' ? -1 : PIPELINE_LAYERS.findIndex((l) => l.id === activeLayer);
  const highlightedLayerIdx = hoveredLayer >= 0 ? hoveredLayer : activeFilterIdx;
  const focusedLayerMeta = highlightedLayerIdx >= 0 ? PIPELINE_LAYERS[highlightedLayerIdx] : undefined;

  const stepScene = useCallback(
    (dir: 1 | -1) => {
      const stops = [0, ...(visibleItems.length > 0 ? visibleItems : WORK_ITEMS).map((w) => w.scene)];
      const curIdx = stops.indexOf(activeScene);
      const nextIdx = curIdx < 0 ? (dir > 0 ? 1 : stops.length - 1) : (curIdx + dir + stops.length) % stops.length;
      onSelectScene(stops[nextIdx]);
    },
    [activeScene, onSelectScene, visibleItems],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (typeof document !== 'undefined') {
      try {
        if (document.querySelector(':popover-open')) return;
      } catch {
        // Ignore if :popover-open is unsupported
      }
    }
    if (e.key === 'Escape' && activeScene > 0) {
      e.preventDefault();
      onSelectScene(0);
      return;
    }
    if ((e.target as HTMLElement).closest('input, textarea')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepScene(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepScene(-1);
    }
  };

  const onCardTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };
  const onCardTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      stepScene(dx < 0 ? 1 : -1);
    }
  };

  const desktopTerms = new Set<GlossaryKey>(usedTerms);
  const mobileTerms = new Set<GlossaryKey>(usedTerms);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      onKeyDown={onKeyDown}
      onFocusCapture={onFocusSection}
      className="cockpit-work showcase-layer showcase-work relative z-10 flex min-h-[calc(100svh-3.5rem-1px)] flex-col justify-between py-2.5 sm:min-h-[calc(100svh-4rem-1px)] sm:py-4 lg:py-6"
    >
      <div className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col justify-between px-3.5 sm:px-8">
        {/* Top bar: full heading on desktop, ultra-compact pill strip on mobile so 3D particles get open room */}
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between lg:gap-6" data-panel>
          <div className="sr-only lg:not-sr-only">
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-accent">
              Selected work · scroll or click to morph
            </p>
            <h2
              id="work-heading"
              ref={headingRef}
              tabIndex={-1}
              className="mt-1 font-display text-[clamp(1.65rem,3vw,2.45rem)] font-bold leading-[0.98] tracking-[-0.035em] text-fg outline-none"
            >
              Production systems & research
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter by pipeline layer"
            className="-mx-3.5 flex items-center gap-1 overflow-x-auto px-3.5 [scrollbar-width:none] sm:mx-0 sm:gap-1.5 lg:flex-wrap lg:overflow-visible lg:px-0"
          >
            <button
              type="button"
              aria-pressed={activeLayer === 'all'}
              onClick={() => {
                onChangeLayer('all');
                onHoverLayer(-1);
              }}
              className={[
                'tap-target inline-flex h-7 shrink-0 items-center gap-1 rounded-full border px-2.5 font-mono text-[10px] uppercase tracking-[0.07em] transition-colors lg:h-8 lg:px-3 lg:text-[11px]',
                activeLayer === 'all'
                  ? 'border-fg bg-fg font-semibold text-bg'
                  : 'border-[var(--line-strong)] bg-bg/75 text-fg-2 backdrop-blur-sm hover:border-fg hover:text-fg',
              ].join(' ')}
            >
              All ({WORK_ITEMS.length})
            </button>
            {PIPELINE_LAYERS.map((layer, idx) => {
              const pressed = activeLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  aria-pressed={pressed}
                  onMouseEnter={() => onHoverLayer(idx)}
                  onMouseLeave={() => onHoverLayer(-1)}
                  onFocus={() => onHoverLayer(idx)}
                  onBlur={() => onHoverLayer(-1)}
                  onClick={() => {
                    const next: FilterValue = pressed ? 'all' : layer.id;
                    onChangeLayer(next);
                    if (!pressed && activeItem && !activeItem.layers.includes(layer.id)) {
                      onSelectScene(0);
                    }
                  }}
                  className={[
                    'tap-target inline-flex h-7 shrink-0 items-center gap-1 rounded-full border px-2.5 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors lg:h-8 lg:px-3 lg:text-[11px]',
                    pressed
                      ? 'border-accent bg-accent font-semibold text-bg'
                      : 'border-[var(--line)] bg-bg/75 text-fg-2 backdrop-blur-sm hover:border-[var(--line-strong)] hover:text-fg',
                  ].join(' ')}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: layer.cssColor }}
                  />
                  <span>{layer.index}</span>{' '}
                  <span>{layer.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ==================== UNIFIED RESPONSIVE COCKPIT ==================== */}
        <div className="mt-1.5 flex flex-1 flex-col justify-between lg:mt-4 lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-8">
          {/* Mobile Single-Row Project Indicator Tabs (< 1024px) */}
          <div
            ref={pillBarRef}
            data-panel
            role="group"
            aria-label="Jump to project"
            className="-mx-3.5 flex items-center gap-1 overflow-x-auto px-3.5 py-0.5 [scrollbar-width:none] lg:hidden"
          >
            <button
              type="button"
              data-pill-scene="0"
              aria-pressed={activeScene === 0}
              onClick={() => onSelectScene(0)}
              className={[
                'tap-target inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition-colors',
                activeScene === 0
                  ? 'border-accent bg-accent text-bg'
                  : 'border-[var(--line)] bg-raise/75 text-fg-2 backdrop-blur-sm',
              ].join(' ')}
            >
              <Layers className="h-3 w-3" aria-hidden="true" />
              Hub
            </button>
            {WORK_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                data-pill-scene={item.scene}
                hidden={!matches(item.layers)}
                aria-pressed={activeScene === item.scene}
                onClick={() => onSelectScene(item.scene)}
                className={[
                  'tap-target inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition-colors',
                  activeScene === item.scene
                    ? 'border-accent bg-raise-2 text-fg'
                    : 'border-[var(--line)] bg-raise/75 text-fg-2 backdrop-blur-sm',
                ].join(' ')}
              >
                <span className="font-mono text-[10px] text-accent tabular">{String(idx + 1).padStart(2, '0')}</span>
                {item.shortTitle}
              </button>
            ))}
          </div>

          {/* Desktop Left Rail: 6-Layer Network Overview + 5 Spotlight + 3 More Builds (>= 1024px) */}
          <div
            data-panel
            className="cockpit-rail hidden flex-col justify-between rounded-2xl border border-[var(--line-strong)] bg-bg/80 p-3.5 backdrop-blur-md lg:col-span-4 lg:flex"
          >
            <div>
              <button
                type="button"
                onClick={() => onSelectScene(0)}
                aria-pressed={activeScene === 0}
                className={[
                  'flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors',
                  activeScene === 0
                    ? 'border-accent/80 bg-raise-2 text-fg'
                    : 'border-[var(--line)] bg-raise/40 text-fg-2 hover:border-[var(--line-strong)] hover:text-fg',
                ].join(' ')}
              >
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
                  6-Layer Pipeline Network
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3">Hub</span>
              </button>

              <p className="mt-2.5 px-1 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3">
                Spotlight systems
              </p>
              <ul className="mt-1 space-y-1">
                {spotlight.map((item, idx) => {
                  const selected = activeScene === item.scene;
                  const visible = matches(item.layers);
                  const badge = item.results[0]?.display;
                  return (
                    <li key={item.id} hidden={!visible}>
                      <div
                        className={[
                          'group flex items-center justify-between gap-1 rounded-xl border px-2.5 py-1.5 transition-colors',
                          selected
                            ? 'border-accent bg-raise-2 text-fg'
                            : 'border-transparent text-fg-2 hover:bg-raise/70 hover:text-fg',
                        ].join(' ')}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectScene(item.scene)}
                          aria-current={selected ? 'true' : undefined}
                          className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span className="font-mono text-[11px] text-fg-3 tabular">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="truncate text-sm font-medium text-fg">{item.shortTitle}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-2">
                            {badge ? (
                              <span className="font-mono text-[11px] font-medium text-accent tabular">{badge}</span>
                            ) : null}
                            <LayerDots layers={item.layers} />
                          </span>
                        </button>
                        {item.hasCaseStudy ? (
                          <a
                            href={`/work/${item.id}/`}
                            aria-label={`Details: ${item.title}`}
                            title="Show more details"
                            onClick={(e) => {
                              if (isModifiedClick(e)) return;
                              e.preventDefault();
                              onSelectScene(item.scene);
                              onOpenStudy(item.id);
                            }}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-fg-3 transition-colors hover:bg-bg hover:text-accent"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <p
                hidden={!hasVisibleMore}
                className="mt-2.5 px-1 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3"
              >
                More builds
              </p>
              <ul className="mt-1 space-y-1">
                {moreBuilds.map((item) => {
                  const selected = activeScene === item.scene;
                  const visible = matches(item.layers);
                  return (
                    <li key={item.id} hidden={!visible}>
                      <div
                        className={[
                          'group flex items-center justify-between gap-1 rounded-xl border px-2.5 py-1.5 transition-colors',
                          selected
                            ? 'border-accent bg-raise-2 text-fg'
                            : 'border-transparent text-fg-2 hover:bg-raise/70 hover:text-fg',
                        ].join(' ')}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectScene(item.scene)}
                          aria-current={selected ? 'true' : undefined}
                          className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                        >
                          <span className="truncate text-[13px] font-medium text-fg">{item.shortTitle}</span>
                          <span className="flex shrink-0 items-center gap-2">
                            <span className="font-mono text-[10px] text-fg-3">{item.category}</span>
                            <LayerDots layers={item.layers} />
                          </span>
                        </button>
                        {item.hasCaseStudy ? (
                          <a
                            href={`/work/${item.id}/`}
                            aria-label={`Details: ${item.title}`}
                            title="Show more details"
                            onClick={(e) => {
                              if (isModifiedClick(e)) return;
                              e.preventDefault();
                              onSelectScene(item.scene);
                              onOpenStudy(item.id);
                            }}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-fg-3 transition-colors hover:bg-bg hover:text-accent"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[var(--line)] pt-2 font-mono text-[11px] text-fg-3">
              <span className="truncate">
                {activeItem ? `${String(activeItem.scene).padStart(2, '0')} / 08 · scroll or click` : 'Scroll or click to step through'}
              </span>
              {onSkipToAbout ? (
                <button
                  type="button"
                  onClick={onSkipToAbout}
                  className="inline-flex shrink-0 items-center gap-1 text-fg-2 transition-colors hover:text-accent"
                >
                  Background
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Shared 3D Particle Arena + Single SVG Fallback + Bottom Card */}
          <div className="flex flex-1 flex-col justify-between lg:col-span-8">
            <div
              className={[
                'relative my-1 flex min-h-[240px] flex-1 items-center justify-center sm:min-h-[300px] lg:my-0 lg:min-h-[16rem]',
                engineState === 'on' ? 'pointer-events-none' : '',
              ].join(' ')}
            >
              <div
                className={[
                  'w-full max-w-[600px]',
                  engineState === 'on' ? 'hidden' : engineState === 'pending' ? 'nojs-only' : '',
                ].join(' ')}
              >
                <StaticNetwork activeLayer={highlightedLayerIdx} />
              </div>
            </div>

            {/* Desktop Docked Frosted Inspector Card (>= 1024px) */}
            <div
              data-panel
              className="cockpit-dock hidden rounded-2xl border border-[var(--line-strong)] bg-bg/86 p-4 backdrop-blur-md sm:p-5 lg:block"
            >
              {!activeItem ? (
                <div key="hub-inspector" className="panel-in">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-accent">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {focusedLayerMeta
                        ? `${focusedLayerMeta.index} ${focusedLayerMeta.name} layer`
                        : 'Data in · Measured answers out'}
                    </p>
                    <span className="font-mono text-xs text-fg-3">
                      Scroll or pick any of the {visibleItems.length} systems
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold tracking-[-0.03em] text-fg">
                    {focusedLayerMeta
                      ? focusedLayerMeta.detail
                      : 'Six connected layers across every production AI system I ship.'}
                  </h3>
                  <p className="mt-1.5 max-w-[66ch] text-sm leading-relaxed text-fg-2">
                    <TextWithTerms
                      text="From bilingual embeddings and multi-model RAG to FastAPI and gRPC services at 4.6 ms p50 latency—keep scrolling or click any project on the left to morph the 3D particles."
                      used={desktopTerms}
                    />
                  </p>
                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectScene(visibleItems[0]?.scene ?? 1)}
                      className="tap-target inline-flex h-9 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-bg transition-colors hover:bg-accent-soft"
                    >
                      Inspect {visibleItems[0]?.shortTitle ?? WORK_ITEMS[0].shortTitle}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div key={activeItem.id} className="panel-in">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs text-fg-3">
                      <span className="text-accent">{activeItem.category}</span>
                      {' · '}
                      {byline(activeItem)}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepScene(-1)}
                        aria-label="Previous project"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg-2 transition-colors hover:border-fg hover:text-fg"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepScene(1)}
                        aria-label="Next project"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg-2 transition-colors hover:border-fg hover:text-fg"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectScene(0)}
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--line)] px-2.5 font-mono text-[11px] text-fg-2 transition-colors hover:border-[var(--line-strong)] hover:text-fg"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                        Network
                      </button>
                    </div>
                  </div>

                  <div className="mt-1.5 grid gap-4 xl:grid-cols-12 xl:items-end">
                    <div className="xl:col-span-7">
                      <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-fg">
                        {activeItem.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-fg-2">
                        <TextWithTerms text={activeItem.plain} used={desktopTerms} />
                      </p>
                      {activeItem.facts ? (
                        <p className="mt-1 text-xs leading-relaxed text-fg-3">
                          <TextWithTerms text={activeItem.facts} used={desktopTerms} />
                        </p>
                      ) : null}
                      <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tech stack">
                        {activeItem.stack.slice(0, 6).map((tech) => (
                          <li
                            key={tech}
                            className="rounded-md border border-[var(--line)] bg-raise px-2 py-0.5 font-mono text-[11px] text-fg-2"
                          >
                            <TextWithTerms text={tech} used={desktopTerms} />
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col items-start justify-between gap-2.5 xl:col-span-5 xl:items-end">
                      {activeItem.results.length > 0 ? (
                        <dl className="flex flex-wrap gap-x-6 gap-y-2 xl:justify-end">
                          {activeItem.results.slice(0, 2).map((res) => (
                            <div key={res.label} className="flex flex-col xl:items-end">
                              <dt className="order-2 text-xs text-fg-3">
                                <TextWithTerms text={res.label} used={desktopTerms} />
                              </dt>
                              <dd className="order-1 font-display text-2xl font-bold leading-none tracking-[-0.03em] text-accent tabular">
                                {res.display}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-2">
                        {activeItem.hasCaseStudy ? (
                          <a
                            href={`/work/${activeItem.id}/`}
                            onClick={(e) => {
                              if (isModifiedClick(e)) return;
                              e.preventDefault();
                              onOpenStudy(activeItem.id);
                            }}
                            className="tap-target inline-flex h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-bg transition-colors hover:bg-accent-soft"
                          >
                            Show more details
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </a>
                        ) : null}
                        {activeItem.links.map((link) => (
                          <a
                            key={link.href}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tap-target inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-raise/70 px-3.5 text-xs font-medium text-fg transition-colors hover:border-fg"
                          >
                            {link.label}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Clean Full-Width Active Card (< 1024px: vertical scroll, horizontal swipe, or pill tap; all [data-work-card] stay in DOM for SSR/no-JS) */}
            <div
              data-panel
              onTouchStart={onCardTouchStart}
              onTouchEnd={onCardTouchEnd}
              className="cockpit-deck space-y-3"
            >
              <div
                data-deck-card
                data-active={activeScene === 0 ? 'true' : 'false'}
                className="w-full rounded-2xl border border-[var(--line-strong)] bg-bg/88 p-3.5 backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    6-Layer Pipeline Hub
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepScene(-1)}
                      aria-label="Previous"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg-2"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepScene(1)}
                      aria-label="Next"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg-2"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <h3 className="mt-1 font-display text-base font-bold leading-snug text-fg">
                  {focusedLayerMeta ? focusedLayerMeta.detail : 'Data in. Measured answers out.'}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-fg-2">
                  <TextWithTerms
                    text={`From bilingual embeddings to 4.6 ms p50 serving—scroll or swipe through all ${visibleItems.length} systems.`}
                    used={new Set(usedTerms)}
                  />
                </p>
                <div className="mt-2.5 flex items-center justify-between border-t border-[var(--line)] pt-2">
                  <span className="font-mono text-[10px] text-fg-3">HUB · {visibleItems.length} systems</span>
                  <button
                    type="button"
                    onClick={() => onSelectScene(visibleItems[0]?.scene ?? 1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
                  >
                    Start tour
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {WORK_ITEMS.map((item, idx) => (
                <article
                  key={item.id}
                  hidden={!matches(item.layers)}
                  data-deck-card
                  data-active={activeScene === item.scene ? 'true' : 'false'}
                  data-work-card={item.id}
                  data-layers={item.layers.join(',')}
                  className="w-full rounded-2xl border border-[var(--line-strong)] bg-bg/88 p-3.5 backdrop-blur-md"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-fg-3">
                    <span className="flex items-center gap-2 font-mono uppercase tracking-[0.08em]">
                      <span className="text-accent">{String(idx + 1).padStart(2, '0')} / 08</span>
                      <span>{item.category}</span>
                      <LayerDots layers={item.layers} />
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => stepScene(-1)}
                        aria-label="Previous project"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg-2"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepScene(1)}
                        aria-label="Next project"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg-2"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-1 font-display text-base font-bold leading-snug text-fg sm:text-lg">{item.title}</h3>
                  <p
                    className={[
                      'mt-0.5 text-xs leading-relaxed text-fg-2 sm:text-[13px]',
                      item.hasCaseStudy ? 'line-clamp-2' : '',
                    ].join(' ')}
                  >
                    <TextWithTerms text={item.plain} used={mobileTerms} />
                  </p>
                  {item.facts ? (
                    <p
                      className={[
                        'mt-0.5 text-[11px] leading-relaxed text-fg-3',
                        item.hasCaseStudy ? 'line-clamp-2' : '',
                      ].join(' ')}
                    >
                      <TextWithTerms text={item.facts} used={mobileTerms} />
                    </p>
                  ) : null}

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-2">
                    {item.results.length > 0 ? (
                      <dl className="flex items-center gap-4">
                        {item.results.slice(0, 2).map((res) => (
                          <div key={res.label} className="flex flex-col">
                            <dt className="order-2 text-[10px] leading-tight text-fg-3">
                              <TextWithTerms text={res.label} used={mobileTerms} />
                            </dt>
                            <dd className="order-1 font-display text-sm font-bold leading-none text-accent tabular sm:text-base">
                              {res.display}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <span className="font-mono text-[11px] text-fg-3">{item.org}</span>
                    )}

                    <div className="flex items-center gap-1.5">
                      {item.hasCaseStudy ? (
                        <a
                          href={`/work/${item.id}/`}
                          onClick={(e) => {
                            if (isModifiedClick(e)) return;
                            e.preventDefault();
                            onOpenStudy(item.id);
                          }}
                          className="tap-target inline-flex h-8 items-center gap-1 rounded-full bg-accent px-3 text-xs font-semibold text-bg"
                        >
                          Show more details
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                      {item.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tap-target inline-flex h-8 items-center gap-1 rounded-full border border-[var(--line-strong)] px-2.5 text-[11px] text-fg"
                        >
                          {link.label}
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
