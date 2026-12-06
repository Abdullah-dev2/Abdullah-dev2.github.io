import { ArrowUpRight } from 'lucide-react';
import { HEADLINE } from '../data/profile';

export function ImpactStrip() {
  return (
    <section
      id="impact"
      aria-label="Measured impact"
      className="border-y border-[var(--line)] bg-raise/45"
    >
      <div className="mx-auto max-w-[1240px] px-5 py-6 sm:px-8 sm:py-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HEADLINE.map((metric) => (
            <a
              key={metric.label}
              href={metric.href ?? '#work'}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-bg p-5 transition-colors hover:border-[var(--line-strong)] hover:bg-raise"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="tabular font-serif text-[clamp(2.25rem,4vw,3.25rem)] leading-none tracking-[-0.02em] text-fg">
                  {metric.display}
                </p>
                <ArrowUpRight
                  className="mt-1 h-4 w-4 shrink-0 text-fg-3 transition-colors group-hover:text-accent"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-3">
                <p className="text-sm font-medium text-fg">{metric.label}</p>
                {metric.plain ? (
                  <p className="mt-1 text-xs leading-relaxed text-fg-3">{metric.plain}</p>
                ) : null}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
