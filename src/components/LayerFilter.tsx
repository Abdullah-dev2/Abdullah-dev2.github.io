import { PIPELINE_LAYERS } from '../data/layers';
import type { LayerId } from '../data/types';

export type FilterValue = 'all' | LayerId;

export interface LayerFilterProps {
  active: FilterValue;
  onChange: (value: FilterValue) => void;
  visibleCount: number;
  totalCount: number;
}

export function LayerFilter({ active, onChange, visibleCount, totalCount }: LayerFilterProps) {
  return (
    <div className="mt-6">
      <div
        className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Filter work by pipeline stage"
      >
        <button
          type="button"
          aria-pressed={active === 'all'}
          onClick={() => onChange('all')}
          className={[
            'tap-target inline-flex min-h-10 shrink-0 items-center rounded-full border px-3.5 text-sm transition-colors sm:px-4',
            active === 'all'
              ? 'border-accent bg-accent text-bg font-medium'
              : 'border-[var(--line)] bg-raise text-fg-2 hover:border-[var(--line-strong)] hover:text-fg',
          ].join(' ')}
        >
          All
        </button>

        {PIPELINE_LAYERS.map((layer) => {
          const pressed = active === layer.id;
          return (
            <button
              key={layer.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => onChange(layer.id)}
              className={[
                'tap-target inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors sm:gap-2 sm:px-4',
                pressed
                  ? 'border-accent bg-accent text-bg font-medium'
                  : 'border-[var(--line)] bg-raise text-fg-2 hover:border-[var(--line-strong)] hover:text-fg',
              ].join(' ')}
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: pressed ? 'var(--color-bg)' : layer.cssColor }}
              />
              {layer.name}
            </button>
          );
        })}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        Showing {visibleCount} of {totalCount}
      </p>
    </div>
  );
}
