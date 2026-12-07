import { ArrowUpRight } from 'lucide-react';
import { CASE_STUDIES, getCaseStudy } from '../data/caseStudies';
import type { GlossaryKey } from '../data/glossary';
import { CaseHeader } from '../components/case/CaseHeader';
import { CaseNav } from '../components/case/CaseNav';
import { CaseSection } from '../components/case/CaseSection';
import { ResultsTable } from '../components/case/ResultsTable';
import { CouncilDiagram } from '../components/diagrams/CouncilDiagram';
import { RecommenderDiagram } from '../components/diagrams/RecommenderDiagram';
import { TextWithTerms } from '../components/TextWithTerms';

export interface CaseStudyPageProps {
  slug: string;
}

export function CaseStudyPage({ slug }: CaseStudyPageProps) {
  const study = getCaseStudy(slug);
  if (!study) return null;

  const idx = CASE_STUDIES.findIndex((c) => c.slug === slug);
  const prev = idx > 0 ? CASE_STUDIES[idx - 1] : undefined;
  const next = idx >= 0 && idx < CASE_STUDIES.length - 1 ? CASE_STUDIES[idx + 1] : undefined;

  // Track glossary terms already wrapped on this page so only the first use gets <Term>.
  const usedTerms = new Set<GlossaryKey>();

  const hasDiagram = study.slug === 'gocare-recommender' || study.slug === 'llm-council';

  return (
    <article id="top" className="mx-auto max-w-[920px] px-4 py-8 sm:px-8 sm:py-10 lg:py-16">
      <CaseHeader study={study} />

      <CaseSection id="one-sentence" title="In one sentence">
        <p className="text-lg text-fg">
          <TextWithTerms text={study.plain} used={usedTerms} />
        </p>
      </CaseSection>

      {study.built.length > 0 ? (
        <CaseSection id="what-i-built" title="What I built">
          <ul className="list-disc space-y-2.5 pl-5 marker:text-accent">
            {study.built.map((item) => (
              <li key={item}>
                <TextWithTerms text={item} used={usedTerms} />
              </li>
            ))}
          </ul>
        </CaseSection>
      ) : null}

      {study.decisions.length > 0 ? (
        <CaseSection id="key-decisions" title="Key decisions">
          <dl className="space-y-4">
            {study.decisions.map((decision) => (
              <div
                key={decision.choice}
                className="rounded-xl border border-[var(--line)] bg-raise/60 p-4"
              >
                <dt className="text-base font-semibold text-fg">
                  <TextWithTerms text={decision.choice} used={usedTerms} />
                </dt>
                <dd className="mt-1.5 text-sm text-fg-2">
                  <TextWithTerms text={decision.why} used={usedTerms} />
                </dd>
              </div>
            ))}
          </dl>
        </CaseSection>
      ) : null}

      {study.evaluation.length > 0 ? (
        <CaseSection id="evaluation" title="How it was evaluated">
          <ul className="list-disc space-y-2.5 pl-5 marker:text-accent">
            {study.evaluation.map((item) => (
              <li key={item}>
                <TextWithTerms text={item} used={usedTerms} />
              </li>
            ))}
          </ul>
        </CaseSection>
      ) : null}

      {study.results.length > 0 ? (
        <CaseSection id="results" title="Results">
          <ResultsTable results={study.results} usedTerms={usedTerms} />
        </CaseSection>
      ) : null}

      {hasDiagram ? (
        <CaseSection id="architecture" title="System structure and ownership">
          {study.slug === 'gocare-recommender' ? <RecommenderDiagram /> : <CouncilDiagram />}
        </CaseSection>
      ) : null}

      {study.stack.length > 0 ? (
        <CaseSection id="stack" title="Stack">
          <ul className="flex flex-wrap gap-2">
            {study.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-lg border border-[var(--line)] bg-raise px-3 py-1.5 font-mono text-xs text-fg"
              >
                <TextWithTerms text={tech} used={usedTerms} />
              </li>
            ))}
          </ul>
        </CaseSection>
      ) : null}

      {study.links.length > 0 ? (
        <CaseSection id="links" title="Links">
          <ul className="space-y-3">
            {study.links.map((link) => (
              <li key={link.href} className="flex flex-wrap items-center gap-3">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-target inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line-strong)] px-5 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent"
                >
                  {link.label}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                {link.status === 'may-sleep' ? (
                  <span className="font-mono text-xs text-fg-3">
                    Free hosting: may take ~30 s to wake.
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </CaseSection>
      ) : null}

      <CaseNav prev={prev} next={next} />
    </article>
  );
}
