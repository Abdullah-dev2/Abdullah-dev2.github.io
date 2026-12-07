import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { CONCEPTS, DATA_TOKENS } from '../../data/explore';
import { PIPELINE_LAYERS } from '../../data/layers';
import type { LatentField, LatentLayout, NameLine, SceneLabel } from '../../lib/latentField';
import { prefersReducedMotion } from '../../lib/motion';

export interface FieldHandle {
  setScene(scene: number): void;
  setFocus(layer: number): void;
  setMorph(value: number): void;
  relayout(): void;
  fire(): void;
  celebrate(): void;
}

export interface FieldCanvasProps {
  handleRef: RefObject<FieldHandle | null>;
  /** A layer's panel covers the lower half of a phone screen. */
  panelOpen: boolean;
  /** Measures the DOM name the particles first assemble into. */
  measureName: (canvas: HTMLCanvasElement) => NameLine[] | null;
  /** The particle name is built (true) or could not be (false). */
  onNameReady: (built: boolean, count: number) => void;
  /** Intro progress 0..1 (the particles condensing into the name). */
  onIntro: (progress: number) => void;
  onSelect: (layer: number) => void;
  /** Clicked anywhere else on the particles: go to the next scene. */
  onAdvance: () => void;
  onHover: (layer: number) => void;
  onFallback: () => void;
}

/** Where the network and its scenes sit inside the pinned stage. */
export function stageLayout(w: number, h: number, panelOpen = false): LatentLayout {
  const aspect = w / h;
  if (w >= 1024) {
    // The copy column sits on the left, the network on the right.
    return { cx: 0.3, cy: -0.02, height: Math.min(1.28, 0.66 * aspect) };
  }
  if (panelOpen) {
    // Showcase the active layer scene cleanly above the bottom card panel.
    const cardEst = Math.min(h * 0.56, w < 640 ? 355 : 370);
    const topPad = 14;
    const gap = 14;
    const boxH = Math.max(150, h - cardEst - topPad - gap);
    const midY = topPad + boxH / 2;
    const cy = 1 - (2 * midY) / h;
    const hVert = (boxH / h) * 1.65;
    const hHoriz = aspect * 1.16;
    return { cx: 0, cy, height: Math.min(1.15, hVert, hHoriz) };
  }
  // Network overview: center cleanly in the open band between intro copy and wrapped chips.
  const topPad = w < 640 ? 178 : 205;
  const botPad = w < 640 ? 116 : 96;
  const boxH = Math.max(140, h - topPad - botPad);
  const midY = topPad + boxH / 2;
  const cy = 1 - (2 * midY) / h;
  const hVert = (boxH / h) * 1.72;
  const hHoriz = aspect * 1.18;
  return { cx: 0, cy, height: Math.min(1.2, hVert, hHoriz) };
}

interface LabelDef {
  key: string;
  scenes: number[];
  anchor: string;
  layer?: number;
  align?: 'below' | 'above' | 'center' | 'left-top' | 'right-top';
  tone?: 'index' | 'chip' | 'quiet' | 'accent' | 'live';
  content: ReactNode;
}

const LABELS: LabelDef[] = [
  ...PIPELINE_LAYERS.map<LabelDef>((layer, i) => ({
    key: `layer-${i}`,
    scenes: [0],
    anchor: `layer-${i}`,
    layer: i,
    tone: 'index',
    content: (
      <>
        {layer.index}
        <span className="hidden text-fg-3 lg:inline">{layer.name}</span>
      </>
    ),
  })),
  ...CONCEPTS.map<LabelDef>((c, k) => ({
    key: `cluster-${k}`,
    scenes: [2],
    anchor: `cluster-${k}`,
    align: k % 2 === 1 ? 'below' : 'above',
    tone: 'chip',
    content: (
      <>
        {c.en} <span className="text-fg-3">/</span> <span lang="ar">{c.ar}</span>
      </>
    ),
  })),
  { key: 'box', scenes: [3], anchor: 'box', align: 'left-top', tone: 'live', content: 'YOLO: fish found' },
  { key: 'lesion', scenes: [3], anchor: 'lesion', align: 'below', tone: 'accent', content: 'U-Net mask: infected tissue' },
  { key: 'bar-0', scenes: [4], anchor: 'bar-0', align: 'above', tone: 'quiet', content: 'full council' },
  { key: 'bar-1', scenes: [4], anchor: 'bar-1', align: 'above', tone: 'accent', content: 'one model' },
  { key: 'bar-2', scenes: [4], anchor: 'bar-2', align: 'above', tone: 'quiet', content: '479' },
  { key: 'bar-3', scenes: [4], anchor: 'bar-3', align: 'above', tone: 'accent', content: '~2,000' },
  {
    key: 'group-a',
    scenes: [4],
    anchor: 'group-a',
    tone: 'chip',
    content: (
      <>
        LLM cost<span className="hidden sm:inline"> per answer</span>
      </>
    ),
  },
  { key: 'group-b', scenes: [4], anchor: 'group-b', tone: 'chip', content: 'automated tests' },
  { key: 'in', scenes: [5], anchor: 'in', align: 'center', tone: 'chip', content: 'requests in' },
  {
    key: 'out',
    scenes: [5],
    anchor: 'out',
    align: 'center',
    tone: 'accent',
    content: (
      <>
        answers out<span className="hidden sm:inline">, 4.6 ms median</span>
        <span className="sm:hidden"> · 4.6 ms</span>
      </>
    ),
  },
  { key: 'service', scenes: [5], anchor: 'service', tone: 'chip', content: 'FastAPI + gRPC in Docker' },
];

const TONES: Record<NonNullable<LabelDef['tone']>, string> = {
  index: 'text-[11px] text-fg-2 sm:text-xs',
  chip: 'bg-bg/80 text-fg',
  quiet: 'text-fg-2',
  accent: 'bg-bg/80 text-accent',
  live: 'bg-live text-bg',
};

/**
 * The particle canvas and its scene labels. The engine is lazy-loaded after
 * first paint and draws with WebGL, or Canvas 2D where WebGL is missing; only
 * a failure hands over to the SVG fallback and the DOM name.
 */
export function FieldCanvas({
  handleRef,
  panelOpen,
  measureName,
  onNameReady,
  onIntro,
  onSelect,
  onAdvance,
  onHover,
  onFallback,
}: FieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [ready, setReady] = useState(false);
  const callbacks = useRef({ measureName, onNameReady, onIntro, onSelect, onAdvance, onHover, onFallback });
  callbacks.current = { measureName, onNameReady, onIntro, onSelect, onAdvance, onHover, onFallback };
  const panelOpenRef = useRef(panelOpen);

  useEffect(() => {
    if (panelOpenRef.current === panelOpen) return;
    panelOpenRef.current = panelOpen;
    handleRef.current?.relayout();
  }, [panelOpen, handleRef]);

  useEffect(() => {
    let cancelled = false;
    let field: LatentField | null = null;
    let idle: number | null = null;

    // Fetch the engine straight away; build it once the main thread is free.
    const engine = import('../../lib/latentField');
    engine.catch(() => undefined);

    const boot = async () => {
      try {
        const mod = await engine;
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;
        const labels: SceneLabel[] = [];
        LABELS.forEach((def, i) => {
          const el = labelRefs.current[i];
          if (el) labels.push({ el, scenes: def.scenes, anchor: def.anchor, layer: def.layer });
        });
        const created = mod.createLatentField({
          canvas,
          reducedMotion: prefersReducedMotion(),
          layers: PIPELINE_LAYERS,
          tokens: DATA_TOKENS,
          labels,
          layout: (w, h) => stageLayout(w, h, panelOpenRef.current),
          name: () => callbacks.current.measureName(canvas),
          onNameReady: (built) => callbacks.current.onNameReady(built, created.count),
          onIntro: (p) => callbacks.current.onIntro(p),
          onSelect: (l) => callbacks.current.onSelect(l),
          onAdvance: () => callbacks.current.onAdvance(),
          onFocus: (l) => callbacks.current.onHover(l),
          onContextLost: () => callbacks.current.onFallback(),
        });
        field = created;
        handleRef.current = created;
        setReady(true);
      } catch {
        if (!cancelled) callbacks.current.onFallback();
      }
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      idle = w.requestIdleCallback(() => void boot(), { timeout: 200 });
    } else {
      idle = window.setTimeout(() => void boot(), 1);
    }

    return () => {
      cancelled = true;
      if (idle !== null) {
        if (typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(idle);
        else window.clearTimeout(idle);
      }
      field?.destroy();
      handleRef.current = null;
    };
  }, [handleRef]);

  return (
    <div data-testid="network-webgl" className="absolute inset-0">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={[
          'absolute inset-0 h-full w-full transition-opacity duration-500 motion-reduce:transition-none',
          ready ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {LABELS.map((def, i) => (
          <span
            key={def.key}
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            data-align={def.align}
            className={[
              'absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap rounded-[4px] px-1.5 py-0.5 font-mono uppercase tracking-[0.12em] opacity-0 will-change-transform',
              def.tone === 'index' ? '' : 'text-[10px] sm:text-[11px]',
              TONES[def.tone ?? 'chip'],
            ].join(' ')}
          >
            {def.content}
          </span>
        ))}
      </div>
    </div>
  );
}
