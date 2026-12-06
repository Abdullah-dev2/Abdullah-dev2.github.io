import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createLatentField, STAGE_COUNT, type LatentField, type LatentLayout, type StageLabel } from '../lib/latentField';
import { stageFromCenters } from '../lib/stage';
import { canUseWebGL } from '../lib/webgl';
import { prefersReducedMotion } from '../lib/motion';
import { CHAPTERS, CONCEPTS, DATA_TOKENS, PIPELINE_LAYERS } from '../data/portfolio';

function pickCount(): number {
  const narrow = window.matchMedia?.('(max-width: 767px)').matches ?? false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return narrow || cores <= 4 || memory <= 4 ? 14000 : 26000;
}

/** Where the scenes sit inside the full-viewport canvas, per breakpoint. */
export function layoutFor(w: number, h: number): LatentLayout {
  const aspect = w / h;
  if (w >= 1024) {
    return { cx: 0.48, cy: 0.04, height: Math.min(1.4, 0.6 * aspect) };
  }
  // Phones and tablets: the scene fills the upper part, text reads below it.
  return { cx: 0, cy: 0.44, height: Math.min(0.8, 1.2 * aspect) };
}

interface LabelDef {
  key: string;
  stages: number[];
  anchor: string;
  layer?: number;
  align?: 'below' | 'above' | 'center' | 'left-top' | 'right-top';
  tone?: 'chip' | 'quiet' | 'accent' | 'live';
  content: ReactNode;
}

const LABELS: LabelDef[] = [
  ...PIPELINE_LAYERS.map<LabelDef>((layer, i) => ({
    key: `layer-${i}`,
    stages: [0, STAGE_COUNT - 1],
    anchor: `layer-${i}`,
    layer: i,
    tone: 'chip',
    content: (
      <>
        <span className="hidden text-fg-3 sm:inline">{String(i + 1).padStart(2, '0')}</span>
        {layer.name}
      </>
    ),
  })),
  ...CONCEPTS.map<LabelDef>((c, k) => ({
    key: `cluster-${k}`,
    stages: [2],
    anchor: `cluster-${k}`,
    align: k % 2 === 1 ? 'below' : 'above',
    tone: 'chip',
    content: (
      <>
        {c.en} <span className="text-fg-3">·</span> <span lang="ar">{c.ar}</span>
      </>
    ),
  })),
  { key: 'box', stages: [3], anchor: 'box', align: 'left-top', tone: 'live', content: 'tilapia 0.94 · diseased' },
  { key: 'lesion', stages: [3], anchor: 'lesion', align: 'below', tone: 'accent', content: 'U-Net mask · infected tissue' },
  { key: 'bar-0', stages: [4], anchor: 'bar-0', align: 'above', tone: 'quiet', content: 'council' },
  { key: 'bar-1', stages: [4], anchor: 'bar-1', align: 'above', tone: 'accent', content: 'one model' },
  { key: 'bar-2', stages: [4], anchor: 'bar-2', align: 'above', tone: 'quiet', content: '479' },
  { key: 'bar-3', stages: [4], anchor: 'bar-3', align: 'above', tone: 'accent', content: '~2,000' },
  {
    key: 'group-a',
    stages: [4],
    anchor: 'group-a',
    tone: 'chip',
    content: (
      <>
        LLM cost<span className="hidden sm:inline">&nbsp;per answer · same quality</span>
      </>
    ),
  },
  { key: 'group-b', stages: [4], anchor: 'group-b', tone: 'chip', content: 'automated tests' },
  { key: 'in', stages: [5], anchor: 'in', align: 'center', tone: 'chip', content: 'requests in' },
  { key: 'out', stages: [5], anchor: 'out', align: 'center', tone: 'accent', content: 'answers out · 4.6 ms' },
  { key: 'service', stages: [5], anchor: 'service', tone: 'chip', content: 'FastAPI · gRPC · Docker' },
];

const TONES: Record<NonNullable<LabelDef['tone']>, string> = {
  chip: 'bg-bg/75 text-fg',
  quiet: 'text-fg-2',
  accent: 'bg-bg/75 text-accent',
  live: 'bg-live text-bg',
};

export interface LatentSpaceProps {
  /** Element wrapping the hero and every chapter; its [data-stage] children drive the journey. */
  rootRef: RefObject<HTMLElement | null>;
}

export function LatentSpace({ rootRef }: LatentSpaceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [failed, setFailed] = useState(() => typeof window === 'undefined' || !canUseWebGL());
  const [live, setLive] = useState(false);
  const [focused, setFocused] = useState(-1);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (failed) return;
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    let field: LatentField | null = null;
    let scrollRaf = 0;
    let observer: IntersectionObserver | null = null;
    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-stage]')).sort(
      (x, y) => Number(x.dataset.stage) - Number(y.dataset.stage)
    );

    const syncStage = () => {
      scrollRaf = 0;
      if (!field || sections.length === 0) return;
      const centers = sections.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      const stage = stageFromCenters(window.innerHeight / 2, centers);
      field.setStage(stage);
      setStageIndex(Math.round(stage));
    };
    const onScroll = () => {
      if (scrollRaf === 0) scrollRaf = requestAnimationFrame(syncStage);
    };

    const labels: StageLabel[] = [];
    LABELS.forEach((def, i) => {
      const el = labelRefs.current[i];
      if (el) labels.push({ el, stages: def.stages, anchor: def.anchor, layer: def.layer });
    });

    try {
      field = createLatentField({
        canvas,
        count: pickCount(),
        reducedMotion: prefersReducedMotion(),
        layers: PIPELINE_LAYERS,
        tokens: DATA_TOKENS,
        labels,
        layout: layoutFor,
        onFocus: setFocused,
        onContextLost: () => setFailed(true),
      });
    } catch {
      setFailed(true);
      return;
    }

    setLive(true);
    syncStage();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver((entries) => field?.setActive(Boolean(entries[0]?.isIntersecting)), {
        threshold: 0,
      });
      observer.observe(root);
    }

    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      observer?.disconnect();
      field?.destroy();
    };
  }, [failed, rootRef]);

  if (failed) {
    return <div aria-hidden="true" data-testid="latent-fallback" className="hidden" />;
  }

  const hovered = focused >= 0 ? PIPELINE_LAYERS[focused] : null;
  const chapter = CHAPTERS.find((c) => c.stage === stageIndex);

  return (
    <div aria-hidden="true" className="pointer-events-none sticky top-0 z-0 -mb-[100svh] h-[100svh] w-full overflow-hidden">
      <canvas
        ref={canvasRef}
        className={['absolute inset-0 h-full w-full transition-opacity duration-1000', live ? 'opacity-100' : 'opacity-0'].join(' ')}
      />

      <div className="absolute inset-0">
        {LABELS.map((def, i) => (
          <span
            key={def.key}
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            data-align={def.align}
            className={[
              'latent-label absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-[3px] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] opacity-0 sm:text-[11px]',
              TONES[def.tone ?? 'chip'],
            ].join(' ')}
          >
            {def.content}
          </span>
        ))}
      </div>

      <div className="absolute bottom-8 right-8 hidden w-[20rem] font-mono text-[11px] leading-relaxed lg:block">
        {stageIndex === 0 ? (
          <>
            <p className="text-fg-3">fig. 01 — how I build: data in, measured answers out</p>
            <p className="mt-1 min-h-[2.6em] text-fg-2">
              {hovered ? (
                <>
                  <span className="text-accent">{hovered.name}</span> — {hovered.detail}
                </>
              ) : (
                'Hover a layer to read it. Scroll to step inside it.'
              )}
            </p>
          </>
        ) : (
          <>
            <p className="min-h-[2.6em] text-fg-2">{chapter ? chapter.caption : 'fig. 07 — the loop, again'}</p>
            <ol className="mt-2 flex gap-1.5" aria-hidden="true">
              {PIPELINE_LAYERS.map((layer, i) => (
                <li
                  key={layer.name}
                  className={[
                    'h-[3px] flex-1 rounded-full transition-colors duration-500',
                    i + 1 <= stageIndex ? 'bg-accent' : 'bg-[var(--line-strong)]',
                  ].join(' ')}
                />
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}
