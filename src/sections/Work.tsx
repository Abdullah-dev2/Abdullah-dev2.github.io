import { useEffect, useRef } from 'react';
import { AI_PLATFORM_CARD, CASE_STUDIES } from '../data/caseStudies';
import type { GlossaryKey } from '../data/glossary';
import type { LayerId } from '../data/types';
import { LayerFilter, type FilterValue } from '../components/LayerFilter';
import { PlatformWorkCard, WorkCard } from '../components/WorkCard';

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
    CASE_STUDIES.filter((c) => matches(c.layers)).length +
    (matches(AI_PLATFORM_CARD.layers) ? 1 : 0);

  return (
    <section id="work" aria-labelledby="work-heading" className="py-16 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div data-reveal>
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">Selected work</p>
          <h2
            id="work-heading"
            ref={headingRef}
            tabIndex={-1}
            className="mt-3 font-serif text-[clamp(2rem,3.4vw,3rem)] leading-none tracking-[-0.02em] text-fg outline-none"
          >
            Production systems and research
          </h2>
          <p className="mt-3 max-w-[60ch] text-base text-fg-2">
            Every system below starts with what it changed, then walks through architecture,
            evaluation and measured results.
          </p>
        </div>

        <LayerFilter
          active={activeLayer}
          onChange={onChangeLayer}
          visibleCount={visibleCount}
          totalCount={totalCount}
        />

        <div className="mt-4 grid gap-3 sm:mt-6 sm:gap-4 md:grid-cols-2">
          {featured.map((study) => (
            <WorkCard
              key={study.slug}
              study={study}
              hidden={!matches(study.layers)}
              usedTerms={usedTerms}
            />
          ))}

          <PlatformWorkCard
            card={AI_PLATFORM_CARD}
            hidden={!matches(AI_PLATFORM_CARD.layers)}
          />

          {rest.map((study) => (
            <WorkCard
              key={study.slug}
              study={study}
              hidden={!matches(study.layers)}
              usedTerms={usedTerms}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
