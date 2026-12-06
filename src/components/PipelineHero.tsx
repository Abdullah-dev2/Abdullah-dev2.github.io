import { useCallback, useEffect, useRef, useState } from 'react';
import { PIPELINE_LAYERS } from '../data/layers';
import type { LayerId } from '../data/types';
import { prefersReducedMotion } from '../lib/motion';
import { canUseWebGL } from '../lib/webgl';
import type { LabelPosition, LatentField } from '../lib/latentField';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { PipelineSvg } from './PipelineSvg';
import { StageCard } from './StageCard';

export interface PipelineHeroProps {
  onSelectLayer: (layerId: LayerId) => void;
}

interface WebGLStageProps {
  activeLayer: number;
  onHighlight: (index: number) => void;
  onSelect: (layerId: LayerId) => void;
  onFallback: () => void;
}

function PipelineWebGLCanvas({ activeLayer, onHighlight, onSelect, onFallback }: WebGLStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fieldRef = useRef<LatentField | null>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [ready, setReady] = useState(false);

  const applyPositions = useCallback((positions: LabelPosition[]) => {
    positions.forEach((pos, idx) => {
      const btn = btnRefs.current[idx];
      if (!btn) return;
      btn.style.left = `${pos.x.toFixed(1)}px`;
      btn.style.top = `${pos.y.toFixed(1)}px`;
      btn.style.transform = 'translate(-50%, -50%)';
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    let field: LatentField | null = null;
    let idleHandle: number | null = null;

    const boot = async () => {
      try {
        const mod = await import('../lib/latentField');
        if (cancelled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        field = mod.createLatentField({
          canvas,
          reducedMotion: prefersReducedMotion(),
          layers: PIPELINE_LAYERS,
          onFocus: (idx) => {
            if (idx >= 0) onHighlight(idx);
          },
          onPositions: () => {
            if (field) applyPositions(field.getLabelPositions());
          },
          onContextLost: onFallback,
        });
        fieldRef.current = field;
        applyPositions(field.getLabelPositions());
        setReady(true);
      } catch {
        if (!cancelled) onFallback();
      }
    };

    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
      .requestIdleCallback;
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;

    if (typeof ric === 'function') {
      idleHandle = ric(() => {
        void boot();
      }, { timeout: 600 });
    } else {
      idleHandle = window.setTimeout(() => {
        void boot();
      }, 1);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null) {
        if (typeof cic === 'function') cic(idleHandle);
        else window.clearTimeout(idleHandle);
      }
      field?.destroy();
      fieldRef.current = null;
    };
  }, [applyPositions, onFallback, onHighlight]);

  const handleLayerFocus = (idx: number) => {
    onHighlight(idx);
    fieldRef.current?.setFocus(idx);
  };

  const handleLayerBlur = () => {
    fieldRef.current?.setFocus(-1);
  };

  return (
    <div
      data-testid="pipeline-webgl"
      className="relative h-[460px] w-full overflow-hidden rounded-2xl border border-[var(--line)] bg-raise/40"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={[
          'absolute inset-0 h-full w-full transition-opacity duration-500 motion-reduce:transition-none',
          ready ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />

      {/* Five real accessible buttons positioned over the network columns each frame */}
      <div className="pointer-events-none absolute inset-0" role="group" aria-label="Pipeline stages">
        {PIPELINE_LAYERS.map((layer, i) => {
          const isCurrent = activeLayer === i;
          const fallbackLeft = `${12 + i * 19}%`;
          return (
            <button
              key={layer.id}
              ref={(el) => {
                btnRefs.current[i] = el;
              }}
              type="button"
              style={{
                left: fallbackLeft,
                top: '86%',
                transform: 'translate(-50%, -50%)',
              }}
              onMouseEnter={() => handleLayerFocus(i)}
              onMouseLeave={handleLayerBlur}
              onFocus={() => handleLayerFocus(i)}
              onBlur={handleLayerBlur}
              onClick={() => onSelect(layer.id)}
              className={[
                'pointer-events-auto absolute inline-flex min-h-10 flex-col items-center justify-center whitespace-nowrap rounded-lg border px-2 py-1 font-mono text-xs uppercase leading-tight tracking-[0.03em] backdrop-blur-sm transition-colors',
                isCurrent
                  ? 'border-accent bg-raise-2/95 text-fg'
                  : 'border-[var(--line)] bg-bg/85 text-fg-2 hover:border-[var(--line-strong)] hover:text-fg',
              ].join(' ')}
            >
              <span className="text-fg-3">{layer.index}</span>{' '}
              <span>{layer.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PipelineHero({ onSelectLayer }: PipelineHeroProps) {
  const [useWebGL, setUseWebGL] = useState(false);
  const [activeLayer, setActiveLayer] = useState(0);

  useEffect(() => {
    const check = () => {
      setUseWebGL(window.innerWidth >= 1024 && canUseWebGL());
    };
    check();
    const mq = window.matchMedia?.('(min-width: 1024px)');
    if (!mq) return;
    const onChange = () => check();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const handleFallback = useCallback(() => {
    setUseWebGL(false);
  }, []);

  const handleHighlight = useCallback((idx: number) => {
    setActiveLayer(idx);
  }, []);

  const svgFallback = (
    <PipelineSvg activeLayer={activeLayer} onHighlight={handleHighlight} onSelect={onSelectLayer} />
  );

  return (
    <div className="w-full" data-print-hide="true">
      {useWebGL ? (
        <ErrorBoundary fallback={svgFallback}>
          <PipelineWebGLCanvas
            activeLayer={activeLayer}
            onHighlight={handleHighlight}
            onSelect={onSelectLayer}
            onFallback={handleFallback}
          />
        </ErrorBoundary>
      ) : (
        svgFallback
      )}
      <StageCard activeIndex={activeLayer} />
    </div>
  );
}
