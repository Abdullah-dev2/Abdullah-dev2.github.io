import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { GlossaryKey } from '../data/glossary';
import { PIPELINE_LAYERS } from '../data/layers';
import type { CaseStudy, LayerId, PlatformCard } from '../data/types';
import { TextWithTerms } from './TextWithTerms';

function LayerDots({ layers }: { layers: LayerId[] }) {
  return (
    <ul className="flex items-center gap-1.5" aria-label="Pipeline stages">
      {layers.map((id) => {
        const meta = PIPELINE_LAYERS.find((l) => l.id === id);
        if (!meta) return null;
        return (
          <li key={id} className="inline-flex items-center" title={meta.name}>
            <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.cssColor }} />
            <span className="sr-only">{meta.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

function byline(study: Pick<CaseStudy, 'org' | 'client' | 'role'>) {
  return `${study.org}${study.client ? ` · ${study.client}` : ''}${study.role ? ` · ${study.role}` : ''}`;
}

export interface FeaturedWorkProps {
  study: CaseStudy;
  /** Position in the featured list, shown as 01, 02… */
  index: number;
  hidden?: boolean;
  usedTerms: Set<GlossaryKey>;
}

/** A featured system: one wide row with its two headline results. */
export function FeaturedWork({ study, index, hidden = false, usedTerms }: FeaturedWorkProps) {
  const topResults = study.results.slice(0, 2);

  return (
    <article
      hidden={hidden}
      data-reveal
      data-work-card={study.slug}
      data-layers={study.layers.join(',')}
      className="group relative grid gap-5 border-t border-[var(--line)] py-7 sm:gap-6 sm:py-10 lg:grid-cols-12 lg:gap-10"
    >
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-fg-3">
          <span className="font-mono tabular text-fg-2">{String(index + 1).padStart(2, '0')}</span>
          <span>{study.category}</span>
          <LayerDots layers={study.layers} />
        </div>
        <h3 className="mt-3 font-display text-[clamp(1.85rem,3.4vw,3rem)] font-bold leading-[0.98] tracking-[-0.04em] text-fg transition-colors group-hover:text-accent">
          <a href={`/work/${study.slug}/`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {study.title}
          </a>
        </h3>
        <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-fg-2 sm:text-[17px]">{study.plain}</p>
        <p className="mt-3 text-[13px] leading-snug text-fg-3">{byline(study)}</p>
        <p className="mt-2 text-[13px] leading-snug text-fg-3">
          {study.stack.slice(0, 5).map((tag, i) => (
            <span key={tag}>
              {i > 0 ? <span aria-hidden="true"> · </span> : null}
              <TextWithTerms text={tag} used={usedTerms} />
            </span>
          ))}
        </p>
      </div>

      <div className="flex flex-col justify-between gap-5 sm:gap-6 lg:col-span-5">
        {topResults.length > 0 ? (
          <dl className="grid grid-cols-2 gap-x-5 gap-y-4 sm:gap-x-10 sm:gap-y-5 lg:flex lg:flex-col lg:gap-y-6">
            {topResults.map((res) => (
              <div key={res.label} className="flex flex-col">
                <dt className="order-2 mt-1 max-w-[30ch] text-[12.5px] leading-snug text-fg-2 sm:mt-1.5 sm:text-[13px]">
                  <TextWithTerms text={res.label} used={usedTerms} />
                </dt>
                <dd className="order-1 font-display text-[clamp(1.6rem,6.5vw,2.2rem)] font-bold leading-none tracking-[-0.035em] text-fg tabular sm:text-[clamp(2rem,3.6vw,3rem)]">
                  {res.display}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-accent">
          Read the case study
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </p>
      </div>
    </article>
  );
}

export interface MoreWorkProps {
  study: CaseStudy;
  hidden?: boolean;
}

/** A smaller project: one line with a link to its case study. */
export function MoreWork({ study, hidden = false }: MoreWorkProps) {
  return (
    <article
      hidden={hidden}
      data-reveal
      data-work-card={study.slug}
      data-layers={study.layers.join(',')}
      className="group relative grid gap-1.5 border-t border-[var(--line)] py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-8"
    >
      <div>
        <h4 className="font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-fg transition-colors group-hover:text-accent sm:text-2xl">
          <a href={`/work/${study.slug}/`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {study.title}
          </a>
        </h4>
        <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-fg-2 sm:text-base">{study.plain}</p>
      </div>
      <div className="flex items-center gap-3 text-[13px] text-fg-3">
        <span>{study.category}</span>
        <LayerDots layers={study.layers} />
        <ArrowUpRight
          className="h-4 w-4 text-fg-2 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
          aria-hidden="true"
        />
      </div>
    </article>
  );
}

export interface PlatformWorkProps {
  card: PlatformCard;
  hidden?: boolean;
}

/** Work without a public case study: what it is, and the facts. */
export function PlatformWork({ card, hidden = false }: PlatformWorkProps) {
  return (
    <article
      hidden={hidden}
      data-reveal
      data-work-card={card.id}
      data-layers={card.layers.join(',')}
      className="grid gap-1.5 border-t border-[var(--line)] py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-8"
    >
      <div>
        <h4 className="font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-fg sm:text-2xl">
          {card.title}
        </h4>
        <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-fg-2 sm:text-base">{card.plain}</p>
        <p className="mt-1.5 max-w-[62ch] text-[13px] leading-relaxed text-fg-3">{card.facts}</p>
      </div>
      <div className="flex items-center gap-3 text-[13px] text-fg-3">
        <span>{card.category}</span>
        <LayerDots layers={card.layers} />
      </div>
    </article>
  );
}
