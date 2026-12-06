import { ArrowRight, Check } from 'lucide-react';
import type { RefObject } from 'react';
import { SCENE_COPY } from '../../data/explore';
import { PIPELINE_LAYERS } from '../../data/layers';

export interface LayerListProps {
  visited: number[];
  hovered: number;
  buttonRefs: RefObject<(HTMLButtonElement | null)[]>;
  onOpen: (layer: number) => void;
  onHover: (layer: number) => void;
}

/**
 * The five pipeline layers as buttons: a row of chips on phones, a list with
 * each layer's one-line story on desktop. Hovering one lights its column.
 */
export function LayerList({ visited, hovered, buttonRefs, onOpen, onHover }: LayerListProps) {
  return (
    <ol
      aria-label="Pipeline layers"
      className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:block lg:overflow-visible lg:px-0 lg:pb-0"
    >
      {PIPELINE_LAYERS.map((layer, i) => {
        const seen = visited.includes(i);
        return (
          <li key={layer.id} className="shrink-0 lg:border-t lg:border-[var(--line)] lg:last:border-b">
            <button
              ref={(el) => {
                buttonRefs.current[i] = el;
              }}
              type="button"
              onClick={() => onOpen(i)}
              onMouseEnter={() => onHover(i)}
              onMouseLeave={() => onHover(-1)}
              onFocus={() => onHover(i)}
              onBlur={() => onHover(-1)}
              className={[
                'group tap-target inline-flex h-11 items-center gap-2.5 rounded-full border px-4 text-left text-sm transition-colors',
                'lg:flex lg:h-auto lg:w-full lg:gap-4 lg:rounded-none lg:border-0 lg:px-1 lg:py-3.5',
                hovered === i
                  ? 'border-fg/50 bg-raise-2 text-fg lg:bg-transparent'
                  : 'border-[var(--line-strong)] bg-bg/70 text-fg backdrop-blur-sm lg:bg-transparent',
              ].join(' ')}
            >
              <span className="font-mono text-[11px] text-fg-3 tabular">{layer.index}</span>{' '}
              <span className="flex items-center gap-2 font-medium lg:w-32 lg:text-[17px]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: layer.cssColor }} />
                {layer.name}
              </span>{' '}
              <span className="hidden flex-1 text-[15px] text-fg-2 transition-colors group-hover:text-fg lg:block">
                {SCENE_COPY[i].title}
              </span>
              {seen ? (
                <Check className="h-3.5 w-3.5 text-live lg:h-4 lg:w-4" aria-label="explored" />
              ) : (
                <ArrowRight
                  className="hidden h-4 w-4 text-fg-3 transition-[transform,color] group-hover:translate-x-0.5 group-hover:text-accent lg:block"
                  aria-hidden="true"
                />
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
