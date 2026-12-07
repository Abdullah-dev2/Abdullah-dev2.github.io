import { useEffect, useRef } from 'react';
import { AI_PLATFORM_CARD, CASE_STUDIES } from '../data/caseStudies';
import type { GlossaryKey } from '../data/glossary';
import type { LayerId } from '../data/types';
import { LayerFilter, type FilterValue } from '../components/LayerFilter';
import { FeaturedWork, MoreWork, PlatformWork } from '../components/WorkCard';

export interface WorkProps {
  activeLayer: FilterValue;
  onChangeLayer: (value: FilterValue) => void;
  focusRequestCount: number;
  usedTerms: Set<GlossaryKey>;
}

const VALID_LAYERS = new Set<LayerId>(['data', 'embeddings', 'models', 'evaluation', 'production']);

export function Work({ activeLayer, onChangeLayer, focusRequestCount, usedTerms }: WorkProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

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

  const featured = CASE_STUDIES.filter((c) => c.featured);
  const rest = CASE_STUDIES.filter((c) => !c.featured);

  const matches = (layers: LayerId[]) => activeLayer === 'all' || layers.includes(activeLayer);
  const totalCount = CASE_STUDIES.length + 1;
  const visibleCount =
    CASE_STUDIES.filter((c) => matches(c.layers)).length + (matches(AI_PLATFORM_CARD.layers) ? 1 : 0);
  const moreVisible = matches(AI_PLATFORM_CARD.layers) || rest.some((c) => matches(c.layers));

  return (
    <section id="work" aria-labelledby="work-heading" className="py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        <div data-reveal>
          <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-accent">Selected work</p>
          <h2
            id="work-heading"
            ref={headingRef}
            tabIndex={-1}
            className="mt-2.5 font-display text-[clamp(2rem,8vw,4rem)] font-bold leading-[0.96] tracking-[-0.04em] text-fg outline-none sm:mt-3 sm:text-[clamp(2.25rem,4.6vw,4rem)]"
          >
            Production systems and research
          </h2>
          <p className="mt-2.5 max-w-[60ch] text-[15px] text-fg-2 sm:mt-3 sm:text-lg">
            Each one starts with what it changed, then walks through architecture, evaluation and measured
            results.
          </p>
        </div>

        <LayerFilter
          active={activeLayer}
          onChange={onChangeLayer}
          visibleCount={visibleCount}
          totalCount={totalCount}
        />

        <div className="mt-6 border-b border-[var(--line)] sm:mt-8">
          {featured.map((study, i) => (
            <FeaturedWork
              key={study.slug}
              study={study}
              index={i}
              hidden={!matches(study.layers)}
              usedTerms={usedTerms}
            />
          ))}
        </div>

        <div hidden={!moreVisible} className="mt-12 sm:mt-16">
          <h3 className="text-[13px] font-medium uppercase tracking-[0.14em] text-fg-2">More work</h3>
          <div className="mt-3 border-b border-[var(--line)]">
            <PlatformWork card={AI_PLATFORM_CARD} hidden={!matches(AI_PLATFORM_CARD.layers)} />
            {rest.map((study) => (
              <MoreWork key={study.slug} study={study} hidden={!matches(study.layers)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
