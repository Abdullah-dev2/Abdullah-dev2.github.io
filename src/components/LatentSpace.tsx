import { useEffect, useRef, useState, type RefObject } from 'react';
import { createLatentField, type LatentField, type LatentLayout } from '../lib/latentField';
import { canUseWebGL } from '../lib/webgl';
import { prefersReducedMotion } from '../lib/motion';
import { PIPELINE_LAYERS } from '../data/portfolio';

function pickCount(): number {
  const narrow = window.matchMedia?.('(max-width: 767px)').matches ?? false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return narrow || cores <= 4 || memory <= 4 ? 14000 : 26000;
}

/** Where the cloud sits inside the canvas, per breakpoint. */
export function layoutFor(w: number, h: number): LatentLayout {
  const aspect = w / h;
  if (w >= 1024) {
    return { cx: 0.48, cy: 0.06, height: Math.min(1.45, 0.62 * aspect) };
  }
  return { cx: 0, cy: 0.12, height: Math.min(1.5, 1.3 * aspect) };
}

export interface LatentSpaceProps {
  sectionRef: RefObject<HTMLElement | null>;
}

export function LatentSpace({ sectionRef }: LatentSpaceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [failed, setFailed] = useState(() => typeof window === 'undefined' || !canUseWebGL());
  const [live, setLive] = useState(false);
  const [focused, setFocused] = useState(-1);

  useEffect(() => {
    if (failed) return;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    let field: LatentField | null = null;
    let scrollRaf = 0;
    let observer: IntersectionObserver | null = null;

    const syncScroll = () => {
      scrollRaf = 0;
      if (!field) return;
      const rect = section.getBoundingClientRect();
      field.setScrollProgress(-rect.top / Math.max(1, rect.height * 0.8));
    };
    const onScroll = () => {
      if (scrollRaf === 0) scrollRaf = requestAnimationFrame(syncScroll);
    };

    try {
      field = createLatentField({
        canvas,
        count: pickCount(),
        reducedMotion: prefersReducedMotion(),
        layers: PIPELINE_LAYERS,
        labels: labelRefs.current.filter((el): el is HTMLSpanElement => Boolean(el)),
        layout: layoutFor,
        onFocus: setFocused,
        onContextLost: () => setFailed(true),
      });
    } catch {
      setFailed(true);
      return;
    }

    setLive(true);
    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver((entries) => field?.setActive(Boolean(entries[0]?.isIntersecting)), {
        threshold: 0,
      });
      observer.observe(section);
    }

    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
      field?.destroy();
    };
  }, [failed, sectionRef]);

  if (failed) {
    return <div aria-hidden="true" data-testid="latent-fallback" className="pointer-events-none absolute inset-0" />;
  }

  const active = focused >= 0 ? PIPELINE_LAYERS[focused] : null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-12 h-[44svh] lg:inset-0 lg:h-auto">
      <canvas
        ref={canvasRef}
        className={['absolute inset-0 h-full w-full transition-opacity duration-1000', live ? 'opacity-100' : 'opacity-0'].join(' ')}
      />

      <div className="absolute inset-0 overflow-hidden">
        {PIPELINE_LAYERS.map((layer, i) => (
          <span
            key={layer.name}
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            className="latent-label absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-[3px] bg-bg/75 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-fg opacity-0 sm:text-[11px]"
          >
            <span className="hidden text-fg-3 sm:inline">{String(i + 1).padStart(2, '0')}</span>
            {layer.name}
          </span>
        ))}
      </div>

      <div className="absolute bottom-8 right-8 hidden w-[19rem] font-mono text-[11px] leading-relaxed lg:block">
        <p className="text-fg-3">fig. 01 — how I build: data in, measured answers out</p>
        <p className="mt-1 min-h-[2.6em] text-fg-2">
          {active ? (
            <>
              <span className="text-accent">{active.name}</span> — {active.detail}
            </>
          ) : (
            'Hover a layer to read it. Move through the network to disturb it.'
          )}
        </p>
      </div>
    </div>
  );
}
