import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { lazy, Suspense, type MouseEvent } from 'react';
import { CASE_STUDIES } from '../../data/caseStudies';
import type { GlossaryKey } from '../../data/glossary';
import { PIPELINE_LAYERS } from '../../data/layers';
import type { CaseStudy } from '../../data/types';
import { CouncilDiagram } from '../diagrams/CouncilDiagram';
import { RecommenderDiagram } from '../diagrams/RecommenderDiagram';
import { TextWithTerms } from '../TextWithTerms';

const GoCareSearchLab = lazy(() =>
  import('./GoCareSearchLab').then((m) => ({ default: m.GoCareSearchLab })),
);
const CouncilCostLab = lazy(() =>
  import('./CouncilCostLab').then((m) => ({ default: m.CouncilCostLab })),
);

export interface CaseSpecContentProps {
  study: CaseStudy;
  /** 'page' uses h1/h2 for standalone /work/<slug>/ routes; 'drawer' uses h2/h3 inside the homepage modal. */
  variant: 'page' | 'drawer';
  titleId?: string;
  onClose?: () => void;
  onSelectSlug?: (slug: string) => void;
}

function isModifiedClick(e: MouseEvent<HTMLAnchorElement>): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
}

export function CaseSpecContent({
  study,
  variant,
  titleId,
  onClose,
  onSelectSlug,
}: CaseSpecContentProps) {
  const idx = CASE_STUDIES.findIndex((c) => c.slug === study.slug);
  const prev = idx > 0 ? CASE_STUDIES[idx - 1] : undefined;
  const next = idx >= 0 && idx < CASE_STUDIES.length - 1 ? CASE_STUDIES[idx + 1] : undefined;

  // Fresh glossary set per spec view so first-use <Term> popovers always appear cleanly.
  const usedTerms = new Set<GlossaryKey>();
  const TitleTag = variant === 'page' ? 'h1' : 'h2';
  const CardHeading = variant === 'page' ? 'h2' : 'h3';
  const hasDiagram = study.slug === 'gocare-recommender' || study.slug === 'llm-council';
  const hasDecisionsOrEval = study.decisions.length > 0 || study.evaluation.length > 0;

  return (
    <div className="space-y-5">
      {/* Top action bar (sticky in drawer so Prev / Next / Close stay reachable) */}
      <div
        className={[
          'flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3.5',
          variant === 'drawer'
            ? 'sticky top-0 z-20 -mx-4 bg-bg/92 px-4 pt-2 backdrop-blur-md sm:-mx-7 sm:px-7 sm:pt-5'
            : '',
        ].join(' ')}
      >
        {variant === 'page' ? (
          <a
            href="/#work"
            className="ulink inline-flex min-h-9 items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-fg-2 hover:text-fg"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All work
          </a>
        ) : (
          <div className="flex items-center gap-1.5">
            {prev ? (
              <a
                href={`/work/${prev.slug}/`}
                onClick={(e) => {
                  if (!onSelectSlug || isModifiedClick(e)) return;
                  e.preventDefault();
                  onSelectSlug(prev.slug);
                }}
                className="tap-target inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3 font-mono text-[11px] text-fg-2 transition-colors hover:border-fg hover:text-fg"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{prev.title}</span>
                <span className="sm:hidden">Prev</span>
              </a>
            ) : null}
            {next ? (
              <a
                href={`/work/${next.slug}/`}
                onClick={(e) => {
                  if (!onSelectSlug || isModifiedClick(e)) return;
                  e.preventDefault();
                  onSelectSlug(next.slug);
                }}
                className="tap-target inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3 font-mono text-[11px] text-fg-2 transition-colors hover:border-fg hover:text-fg"
              >
                <span className="hidden sm:inline">{next.title}</span>
                <span className="sm:hidden">Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="whitespace-nowrap rounded-full border border-[var(--line)] bg-raise-2 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-2">
            {study.category}
            {study.period ? ` · ${study.period}` : ''}
          </span>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="tap-target inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg-2 transition-colors hover:border-fg hover:text-fg"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Header + Immediate External Links */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-[44rem]">
            <TitleTag
              id={titleId}
              className="font-display text-[clamp(1.75rem,5vw,3rem)] font-bold leading-[0.98] tracking-[-0.035em] text-fg"
            >
              {study.title}
            </TitleTag>
            <p className="mt-2 text-base leading-relaxed text-fg-2 sm:text-[17px]">
              <TextWithTerms text={study.plain} used={usedTerms} />
            </p>
          </div>

          {study.links.length > 0 ? (
            <div className="flex flex-col items-start gap-1.5 sm:items-end">
              <div className="flex flex-wrap items-center gap-2">
                {study.links.map((link, lIdx) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={[
                      'tap-target inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors',
                      lIdx === 0
                        ? 'bg-accent font-semibold text-bg hover:bg-accent-soft'
                        : 'border border-[var(--line-strong)] bg-raise text-fg hover:border-fg',
                    ].join(' ')}
                  >
                    {link.label}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ))}
              </div>
              {study.links.some((l) => l.status === 'may-sleep') ? (
                <p className="font-mono text-[11px] text-fg-3">Free hosting: may take ~30 s to wake.</p>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Meta strip: Org, Role, Pipeline layers & Tech stack */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-[var(--line)] bg-raise/60 px-4 py-3 text-xs">
          <div>
            <span className="font-mono uppercase tracking-[0.08em] text-fg-3">Org: </span>
            <span className="font-medium text-fg">
              {study.org}
              {study.client ? ` — ${study.client}` : ''}
            </span>
          </div>
          {study.role ? (
            <div>
              <span className="font-mono uppercase tracking-[0.08em] text-fg-3">Role: </span>
              <span className="text-fg-2">{study.role}</span>
            </div>
          ) : null}
          <ul className="flex flex-wrap items-center gap-1.5" aria-label="Pipeline layers">
            {study.layers.map((id) => {
              const layer = PIPELINE_LAYERS.find((l) => l.id === id);
              if (!layer) return null;
              return (
                <li
                  key={id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-bg px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-fg-2"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: layer.cssColor }}
                  />
                  {layer.name}
                </li>
              );
            })}
          </ul>
        </div>
      </header>

      {/* Metrics-First Bento Strip */}
      {study.results.length > 0 ? (
        <section aria-label="Measured results">
          <dl
            className={[
              'grid gap-3',
              study.results.length >= 4
                ? 'grid-cols-2 lg:grid-cols-4'
                : study.results.length === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2',
            ].join(' ')}
          >
            {study.results.map((res) => (
              <div
                key={res.label}
                className="flex flex-col justify-between rounded-2xl border border-[var(--line-strong)] bg-raise/80 p-4"
              >
                <dt className="order-2 mt-2 text-xs font-semibold text-fg">
                  <TextWithTerms text={res.label} used={usedTerms} />
                  {res.plain ? (
                    <span className="mt-0.5 block font-normal leading-snug text-fg-3">
                      <TextWithTerms text={res.plain} used={usedTerms} />
                    </span>
                  ) : null}
                </dt>
                <dd className="order-1 font-display text-[clamp(1.6rem,3.4vw,2.35rem)] font-bold leading-none tracking-[-0.035em] text-accent tabular">
                  {res.display}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {/* Stack pills */}
      {study.stack.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
          {study.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-lg border border-[var(--line)] bg-raise px-2.5 py-1 font-mono text-xs text-fg"
            >
              <TextWithTerms text={tech} used={usedTerms} />
            </li>
          ))}
        </ul>
      ) : null}

      {/* 2-Column Bento Cards: What I Built + Decisions & Evaluation */}
      <div className={hasDecisionsOrEval ? 'grid gap-4 lg:grid-cols-12' : ''}>
        {study.built.length > 0 ? (
          <section
            aria-labelledby={`built-${study.slug}`}
            className={[
              'rounded-2xl border border-[var(--line)] bg-raise/65 p-5',
              hasDecisionsOrEval ? 'lg:col-span-6' : '',
            ].join(' ')}
          >
            <CardHeading
              id={`built-${study.slug}`}
              className="font-display text-lg font-semibold tracking-[-0.02em] text-fg"
            >
              What I built
            </CardHeading>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-fg-2 marker:text-accent">
              {study.built.map((item) => (
                <li key={item}>
                  <TextWithTerms text={item} used={usedTerms} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {hasDecisionsOrEval ? (
          <div className="space-y-4 lg:col-span-6">
            {study.decisions.length > 0 ? (
              <section
                aria-labelledby={`decisions-${study.slug}`}
                className="rounded-2xl border border-[var(--line)] bg-raise/65 p-5"
              >
                <CardHeading
                  id={`decisions-${study.slug}`}
                  className="font-display text-lg font-semibold tracking-[-0.02em] text-fg"
                >
                  Key decisions
                </CardHeading>
                <dl className="mt-3 space-y-3">
                  {study.decisions.map((decision) => (
                    <div
                      key={decision.choice}
                      className="rounded-xl border border-[var(--line)] bg-bg/60 p-3"
                    >
                      <dt className="text-sm font-semibold text-fg">
                        <TextWithTerms text={decision.choice} used={usedTerms} />
                      </dt>
                      <dd className="mt-1 text-xs leading-relaxed text-fg-2">
                        <TextWithTerms text={decision.why} used={usedTerms} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}

            {study.evaluation.length > 0 ? (
              <section
                aria-labelledby={`eval-${study.slug}`}
                className="rounded-2xl border border-[var(--line)] bg-raise/65 p-5"
              >
                <CardHeading
                  id={`eval-${study.slug}`}
                  className="font-display text-lg font-semibold tracking-[-0.02em] text-fg"
                >
                  How it was evaluated
                </CardHeading>
                <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-fg-2 marker:text-accent">
                  {study.evaluation.map((item) => (
                    <li key={item}>
                      <TextWithTerms text={item} used={usedTerms} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Inline interactive micro-proofs (GoCare bilingual search & LLM Council benchmark) */}
      {study.slug === 'gocare-recommender' || study.slug === 'llm-council' ? (
        <Suspense
          fallback={
            <div className="min-h-[268px] rounded-2xl border border-[var(--line)] bg-bg/65 p-4 sm:p-5" />
          }
        >
          {study.slug === 'gocare-recommender' ? <GoCareSearchLab /> : <CouncilCostLab />}
        </Suspense>
      ) : null}

      {/* Ownership & System Structure Diagram */}
      {hasDiagram ? (
        <section
          aria-labelledby={`arch-${study.slug}`}
          className="rounded-2xl border border-[var(--line)] bg-raise/65 p-5"
        >
          <CardHeading
            id={`arch-${study.slug}`}
            className="mb-4 font-display text-lg font-semibold tracking-[-0.02em] text-fg"
          >
            System structure and ownership
          </CardHeading>
          {study.slug === 'gocare-recommender' ? <RecommenderDiagram /> : <CouncilDiagram />}
        </section>
      ) : null}

      {/* Standalone page bottom navigation */}
      {variant === 'page' && (prev || next) ? (
        <nav aria-label="Other case studies" className="grid gap-3 pt-2 sm:grid-cols-2">
          {prev ? (
            <a
              href={`/work/${prev.slug}/`}
              className="group flex items-center justify-between rounded-2xl border border-[var(--line)] bg-raise/60 px-4 py-3.5 transition-colors hover:border-[var(--line-strong)] hover:bg-raise"
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-fg group-hover:text-accent">
                <ArrowLeft className="h-4 w-4 text-fg-3" aria-hidden="true" />
                {prev.title}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3">Prev</span>
            </a>
          ) : (
            <div className="hidden sm:block" />
          )}
          {next ? (
            <a
              href={`/work/${next.slug}/`}
              className="group flex items-center justify-between rounded-2xl border border-[var(--line)] bg-raise/60 px-4 py-3.5 transition-colors hover:border-[var(--line-strong)] hover:bg-raise"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3">Next</span>
              <span className="flex items-center gap-2 text-sm font-semibold text-fg group-hover:text-accent">
                {next.title}
                <ArrowRight className="h-4 w-4 text-fg-3" aria-hidden="true" />
              </span>
            </a>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
