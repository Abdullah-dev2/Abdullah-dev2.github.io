import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { PIPELINE_LAYERS } from '../../data/layers';
import type { LatentField, LatentLayout, NameLine, SceneLabel } from '../../lib/latentField';
import { prefersReducedMotion } from '../../lib/motion';

export type StageMode = 'cockpit' | 'ambient';

export interface FieldHandle {
  setScene(scene: number): void;
  setFocus(layer: number): void;
  setMorph(value: number): void;
  setAmbient(value: number): void;
  relayout(): void;
  fire(): void;
  celebrate(): void;
}

export interface FieldCanvasProps {
  handleRef: RefObject<FieldHandle | null>;
  mode: StageMode;
  /** Measures the DOM name in un-scrolled hero viewport coordinates. */
  measureName: (canvas: HTMLCanvasElement) => NameLine[] | null;
  onNameReady: (built: boolean, count: number) => void;
  onIntro: (progress: number) => void;
  onSelect: (layer: number) => void;
  onAdvance: () => void;
  onHover: (layer: number) => void;
  onFallback: () => void;
}

/**
 * Places the 3D particle stage inside the persistent fixed viewport canvas:
 * - Desktop cockpit: upper-right stage beside the left project rail and above the bottom inspector dock.
 * - Mobile cockpit: centered in the open particle window between the top filter strip and bottom swipe deck.
 * - Ambient (About & Contact): wide, centered neural constellation behind translucent Bento cards.
 */
export function stageLayout(w: number, h: number, mode: StageMode = 'cockpit'): LatentLayout {
  const aspect = w / Math.max(1, h);
  const isDesktop =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1024px)').matches
      : w >= 1024;

  if (mode === 'ambient') {
    return {
      cx: isDesktop ? 0.3 : 0,
      cy: -0.04,
      height: Math.min(1.38, (isDesktop ? 0.72 : 1.02) * aspect),
    };
  }
  if (isDesktop) {
    const topReserve = h < 700 ? 74 : 92;
    const botReserve = h < 700 ? 196 : 212;
    const boxH = Math.max(220, h - topReserve - botReserve);
    const midY = topReserve + boxH * 0.5;
    const cy = 1 - (2 * midY) / Math.max(1, h);
    const hVert = (boxH / Math.max(1, h)) * 1.56;
    return {
      cx: 0.28,
      cy,
      height: Math.min(1.02, hVert, 0.52 * aspect),
    };
  }
  // Mobile/tablet cockpit: generous open particle band between compact top strip and bottom card.
  const topReserve = w < 640 ? 68 : 78;
  const botReserve = w < 640 ? 236 : 230;
  const boxH = Math.max(185, h - topReserve - botReserve);
  const midY = topReserve + boxH * 0.5;
  const cy = 1 - (2 * midY) / Math.max(1, h);
  const hVert = (boxH / Math.max(1, h)) * 1.62;
  const hHoriz = aspect * 1.12;
  return { cx: 0, cy, height: Math.min(1.06, hVert, hHoriz) };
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
    content: layer.index,
  })),
  // Scene 1: GoCare Recommender
  { key: 'rec-in', scenes: [1], anchor: 'recIn', align: 'left-top', tone: 'chip', content: 'AR + EN queries' },
  { key: 'rec-out', scenes: [1], anchor: 'recOut', align: 'right-top', tone: 'accent', content: '4.6 ms · 214 req/s' },
  {
    key: 'rec-twin',
    scenes: [1],
    anchor: 'recTwin',
    align: 'above',
    tone: 'chip',
    content: (
      <>
        serum <span className="text-fg-3">/</span>{' '}
        <bdi lang="ar" dir="rtl">
          سيروم
        </bdi>
      </>
    ),
  },
  { key: 'rec-core', scenes: [1], anchor: 'recCore', align: 'below', tone: 'quiet', content: 'FastAPI + gRPC split' },
  // Scene 2: LLM Council
  { key: 'council-ring', scenes: [2], anchor: 'councilRing', align: 'above', tone: 'chip', content: 'peer ranking ring' },
  {
    key: 'chairman-core',
    scenes: [2],
    anchor: 'chairmanCore',
    align: 'below',
    tone: 'accent',
    content: 'chairman verdict · 3.6–4.1× lower cost',
  },
  // Scene 3: NEO Arabic Eval
  { key: 'neo-top', scenes: [3], anchor: 'neoTop', align: 'above', tone: 'accent', content: '18 Saudi-dialect slices' },
  { key: 'neo-bot', scenes: [3], anchor: 'neoBot', align: 'below', tone: 'chip', content: 'Arabic MMLU · XNLI · pass@1' },
  // Scene 4: GoCare AI Agents
  { key: 'agent-scan', scenes: [4], anchor: 'agentScan', align: 'above', tone: 'live', content: 'photo audit 0–100' },
  { key: 'agent-triad', scenes: [4], anchor: 'agentTriad', align: 'below', tone: 'chip', content: 'price · image · aftercare' },
  // Scene 5: SeaZera
  { key: 'fish-box', scenes: [5], anchor: 'box', align: 'left-top', tone: 'live', content: 'YOLO · 93.6% mAP@0.5' },
  { key: 'fish-lesion', scenes: [5], anchor: 'lesion', align: 'below', tone: 'accent', content: 'U-Net lesion mask · 0.858 Dice' },
  // Scene 6: Adwat AI Platform
  { key: 'plat-top', scenes: [6], anchor: 'platTop', align: 'above', tone: 'chip', content: 'product registry & releases' },
  { key: 'plat-bot', scenes: [6], anchor: 'platBot', align: 'below', tone: 'accent', content: 'React 19 · RTL · 795 tests' },
  // Scene 7: AniBot
  { key: 'ani-top', scenes: [7], anchor: 'aniTop', align: 'above', tone: 'chip', content: 'mood → LangGraph agent' },
  { key: 'ani-bot', scenes: [7], anchor: 'aniBot', align: 'below', tone: 'accent', content: 'live anime picks + fallback' },
  // Scene 8: Hand Gesture YOLOv5
  { key: 'hand-top', scenes: [8], anchor: 'handTop', align: 'above', tone: 'live', content: 'YOLOv5 · live gesture box' },
  { key: 'hand-bot', scenes: [8], anchor: 'handBot', align: 'below', tone: 'chip', content: '10 desktop controls' },
];

const TONES: Record<NonNullable<LabelDef['tone']>, string> = {
  index: 'text-[11px] text-fg-2 sm:text-xs',
  chip: 'bg-bg/80 text-fg',
  quiet: 'text-fg-2',
  accent: 'bg-bg/80 text-accent',
  live: 'bg-live text-bg',
};

export function FieldCanvas({
  handleRef,
  mode,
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
  const modeRef = useRef<StageMode>(mode);

  useEffect(() => {
    if (modeRef.current === mode) return;
    modeRef.current = mode;
    handleRef.current?.relayout();
  }, [mode, handleRef]);

  useEffect(() => {
    let cancelled = false;
    let field: LatentField | null = null;
    let idle: number | null = null;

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
        const getBounds = () => {
          if (modeRef.current !== 'cockpit') return null;
          const cw = canvas.clientWidth || window.innerWidth;
          const ch = canvas.clientHeight || window.innerHeight;
          const desktop =
            typeof window.matchMedia === 'function' ? window.matchMedia('(min-width: 1024px)').matches : cw >= 1024;
          if (desktop) {
            return {
              left: cw * 0.34,
              top: ch < 700 ? 66 : 82,
              right: cw - 8,
              bottom: ch - (ch < 700 ? 190 : 206),
            };
          }
          return {
            left: 6,
            top: cw < 640 ? 64 : 74,
            right: cw - 6,
            bottom: ch - (cw < 640 ? 228 : 222),
          };
        };
        const created = mod.createLatentField({
          canvas,
          reducedMotion: prefersReducedMotion(),
          layers: PIPELINE_LAYERS,
          labels,
          layout: (w, h) => stageLayout(w, h, modeRef.current),
          bounds: getBounds,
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
    <div
      data-testid="network-webgl"
      data-print-hide="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 top-14 z-0 overflow-hidden sm:top-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_55%_at_68%_44%,rgba(255,106,43,0.065),transparent_72%)]"
      />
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
