import { ArrowLeft } from 'lucide-react';
import { PIPELINE_LAYERS } from '../../data/layers';
import type { CaseStudy } from '../../data/types';

export interface CaseHeaderProps {
  study: CaseStudy;
}

export function CaseHeader({ study }: CaseHeaderProps) {
  return (
    <header className="border-b border-[var(--line)] pb-8">
      <a
        href="/#work"
        className="ulink inline-flex min-h-10 items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-fg-2 hover:text-fg"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        All work
      </a>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-[var(--line)] bg-raise px-3 py-1 font-mono text-xs uppercase tracking-[0.08em] text-fg-2">
          {study.category}
        </span>
        {study.period ? (
          <span className="font-mono text-xs text-fg-3">{study.period}</span>
        ) : null}
      </div>

      <h1 className="mt-4 font-display text-[clamp(2rem,8.5vw,4.5rem)] font-bold leading-[0.96] tracking-[-0.04em] text-fg sm:text-[clamp(2.5rem,5vw,4.5rem)] sm:leading-[0.95]">
        {study.title}
      </h1>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">Organization</dt>
          <dd className="mt-1 text-base text-fg">
            {study.org}
            {study.client ? ` — ${study.client}` : ''}
          </dd>
        </div>

        {study.role ? (
          <div className="sm:col-span-2 lg:col-span-2">
            <dt className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">Role</dt>
            <dd className="mt-1 text-base text-fg">{study.role}</dd>
          </div>
        ) : null}
      </dl>

      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Pipeline layers">
        {study.layers.map((id) => {
          const layer = PIPELINE_LAYERS.find((l) => l.id === id);
          if (!layer) return null;
          return (
            <li
              key={id}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-bg px-3 py-1 font-mono text-xs uppercase tracking-[0.06em] text-fg-2"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: layer.cssColor }}
              />
              {layer.name}
            </li>
          );
        })}
      </ul>
    </header>
  );
}
