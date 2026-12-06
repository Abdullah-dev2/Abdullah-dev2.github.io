import { ArrowRight } from 'lucide-react';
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
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: meta.cssColor }}
            />
            <span className="sr-only">{meta.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export interface WorkCardProps {
  study: CaseStudy;
  hidden?: boolean;
  usedTerms: Set<GlossaryKey>;
}

export function WorkCard({ study, hidden = false, usedTerms }: WorkCardProps) {
  const topResults = study.results.slice(0, 2);
  const stackTags = study.stack.slice(0, 5);

  return (
    <article
      hidden={hidden}
      data-reveal
      data-work-card={study.slug}
      data-layers={study.layers.join(',')}
      className="group relative flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-raise/70 p-3 transition-colors hover:border-[var(--line-strong)] hover:bg-raise sm:p-5"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-[var(--line)] bg-bg px-2.5 py-0.5 font-mono text-xs uppercase tracking-[0.06em] text-fg-2">
            {study.category}
          </span>
          <LayerDots layers={study.layers} />
        </div>

        <h3 className="mt-2 text-lg font-semibold leading-snug text-fg sm:mt-3 sm:text-xl">
          <a
            href={`/work/${study.slug}/`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {study.title}
          </a>
        </h3>

        <p className="mt-1 text-sm leading-snug text-fg-2 sm:mt-1.5 sm:text-base sm:leading-relaxed">
          {study.plain}
        </p>

        <p className="mt-1 text-xs text-fg-3">
          {study.org}
          {study.client ? ` — ${study.client}` : ''}
          {study.role ? ` · ${study.role}` : ''}
        </p>

        {topResults.length > 0 ? (
          <dl className="mt-2 grid grid-cols-2 gap-2 border-t border-[var(--line)] pt-2 sm:mt-3 sm:pt-3">
            {topResults.map((res) => (
              <div key={res.label}>
                <dd className="tabular font-serif text-xl leading-none text-fg sm:text-2xl">
                  {res.display}
                </dd>
                <dt className="mt-0.5 text-xs text-fg-3">
                  <TextWithTerms text={res.label} used={usedTerms} />
                </dt>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      <div className="mt-2 border-t border-[var(--line)] pt-2 sm:mt-3.5 sm:pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ul className="flex flex-wrap gap-1">
            {stackTags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-md border border-[var(--line)] bg-bg px-2 py-0.5 font-mono text-xs text-fg-2"
                >
                  <TextWithTerms text={tag} used={usedTerms} />
                </li>
            ))}
          </ul>
          <p className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent transition-colors group-hover:text-accent-soft sm:text-sm">
            Read the case study
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </p>
        </div>
      </div>
    </article>
  );
}

export interface PlatformWorkCardProps {
  card: PlatformCard;
  hidden?: boolean;
}

export function PlatformWorkCard({ card, hidden = false }: PlatformWorkCardProps) {
  return (
    <article
      hidden={hidden}
      data-reveal
      data-work-card={card.id}
      data-layers={card.layers.join(',')}
      className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-raise/45 p-3 sm:p-5"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-[var(--line)] bg-bg px-2.5 py-0.5 font-mono text-xs uppercase tracking-[0.06em] text-fg-2">
            {card.category}
          </span>
          <LayerDots layers={card.layers} />
        </div>

        <h3 className="mt-3 text-lg font-semibold leading-snug text-fg sm:text-xl">
          {card.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-fg-2 sm:text-base">{card.plain}</p>
        <p className="mt-2 text-xs leading-relaxed text-fg-3">{card.facts}</p>
      </div>

      <div className="mt-3.5 border-t border-[var(--line)] pt-3">
        <ul className="flex flex-wrap gap-1">
          {card.stack.slice(0, 5).map((tag) => (
            <li
              key={tag}
              className="rounded-md border border-[var(--line)] bg-bg px-2 py-0.5 font-mono text-xs text-fg-2"
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
