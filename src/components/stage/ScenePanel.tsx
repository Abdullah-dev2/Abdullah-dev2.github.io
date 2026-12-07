import { ArrowDown, ArrowLeft, ArrowRight, X } from 'lucide-react';
import { SCENE_COPY } from '../../data/explore';
import type { GlossaryKey } from '../../data/glossary';
import { PIPELINE_LAYERS } from '../../data/layers';
import type { LayerId } from '../../data/types';
import { TextWithTerms } from '../TextWithTerms';

export interface ScenePanelProps {
  /** Pipeline layer index, 0..4. */
  layer: number;
  onBack: () => void;
  onOpen: (layer: number) => void;
  onStep: (dir: 1 | -1) => void;
  onFilter: (layerId: LayerId) => void;
}

/** What the visitor reads while the particles show one layer's scene. */
export function ScenePanel({ layer, onBack, onOpen, onStep, onFilter }: ScenePanelProps) {
  const meta = PIPELINE_LAYERS[layer];
  const copy = SCENE_COPY[layer];
  const used = new Set<GlossaryKey>();
  const total = PIPELINE_LAYERS.length;

  return (
    <div data-panel aria-labelledby="scene-title">
      <div className="flex items-center justify-between gap-3">
        <div role="group" aria-label="Layers" className="flex items-center gap-0.5 sm:gap-1">
          {PIPELINE_LAYERS.map((l, i) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`${l.name} layer`}
              aria-current={i === layer ? 'step' : undefined}
              className={[
                'inline-flex h-9 min-w-9 items-center justify-center rounded-full px-2 font-mono text-[11px] tabular transition-colors',
                i === layer ? 'bg-fg text-bg' : 'text-fg-3 hover:bg-raise-2 hover:text-fg',
              ].join(' ')}
            >
              {l.index}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onBack}
          className="tap-target inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm text-fg-2 transition-colors hover:bg-raise-2 hover:text-fg"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          All<span className="hidden sm:inline">&nbsp;layers</span>
        </button>
      </div>

      {/* Only the story re-animates; the controls stay put (and keep focus). */}
      <div key={layer} className="panel-in">
        <p className="mt-2.5 flex items-center gap-2 text-[13px] font-medium text-fg-2 sm:mt-5 sm:text-sm lg:mt-7">
          <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: meta.cssColor }} />
          {meta.name}
        </p>
        <h2
          id="scene-title"
          className="mt-1 font-display text-[clamp(1.45rem,5.5vw,2.2rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-fg sm:mt-1.5 lg:text-[clamp(1.75rem,min(3.4vw,6svh),3.1rem)] lg:leading-[1.02]"
        >
          {copy.title}
        </h2>
        <p className="mt-2 max-w-[46ch] text-[13.5px] leading-[1.45] text-fg-2 sm:mt-3 sm:text-base sm:leading-relaxed">
          <TextWithTerms text={copy.body} used={used} />
        </p>

        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:mt-4 sm:flex sm:flex-wrap sm:gap-x-8 sm:gap-y-3 lg:mt-6">
          {copy.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <dt className="order-2 mt-0.5 max-w-[18ch] text-[12px] leading-snug text-fg-3 sm:mt-1 sm:max-w-[24ch] sm:text-[13px]">
                <TextWithTerms text={stat.label} used={used} />
              </dt>
              <dd className="order-1 font-display text-[clamp(1.45rem,5.5vw,1.9rem)] font-semibold leading-none tracking-[-0.03em] text-accent tabular sm:text-[clamp(1.9rem,3vw,2.6rem)]">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:mt-5 sm:gap-2 lg:mt-7">
        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label={`Previous layer: ${PIPELINE_LAYERS[(layer + total - 1) % total].name}`}
          className="tap-target inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg transition-colors hover:border-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onStep(1)}
          className="tap-target inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-full bg-fg px-3 text-[12.5px] font-medium text-bg transition-colors hover:bg-white sm:gap-2 sm:px-4 sm:text-sm"
        >
          Next: {PIPELINE_LAYERS[(layer + 1) % total].name}
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onFilter(meta.id)}
          className="tap-target ml-auto inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-full px-2 text-[12.5px] text-fg-2 transition-colors hover:text-fg sm:ml-0 sm:gap-1.5 sm:px-3 sm:text-sm"
        >
          See the work
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-4 hidden text-xs text-fg-3 sm:block">
        {copy.caption}
        <span className="hidden lg:inline"> · Click the picture for the next layer.</span>
      </p>
    </div>
  );
}
