import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { CaseStudy } from '../../data/types';

export interface CaseNavProps {
  prev?: CaseStudy;
  next?: CaseStudy;
}

export function CaseNav({ prev, next }: CaseNavProps) {
  return (
    <nav aria-label="Other case studies" className="mt-10 grid gap-4 sm:grid-cols-2">
      {prev ? (
        <a
          href={`/work/${prev.slug}/`}
          className="group flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-raise/60 p-5 transition-colors hover:border-[var(--line-strong)] hover:bg-raise"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous
          </span>
          <span className="mt-2 text-base font-semibold text-fg group-hover:text-accent">
            {prev.title}
          </span>
        </a>
      ) : (
        <div className="hidden sm:block" />
      )}

      {next ? (
        <a
          href={`/work/${next.slug}/`}
          className="group flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-raise/60 p-5 text-left transition-colors hover:border-[var(--line-strong)] hover:bg-raise sm:text-right"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-fg-3 sm:justify-end">
            Next
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="mt-2 text-base font-semibold text-fg group-hover:text-accent">
            {next.title}
          </span>
        </a>
      ) : null}
    </nav>
  );
}
