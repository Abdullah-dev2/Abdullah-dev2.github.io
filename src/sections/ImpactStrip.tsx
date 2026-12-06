import { ArrowUpRight } from 'lucide-react';
import { HEADLINE } from '../data/profile';

export function ImpactStrip() {
  return (
    <section
      id="impact"
      aria-label="Measured impact"
      className="border-y border-[var(--line)] bg-raise/45"
    >
      <div className="mx-auto max-w-[1240px] px-5 py-5 sm:px-8 sm:py-7">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {HEADLINE.map((metric) => (
            <a
              key={metric.label}
              href={metric.href ?? '#work'}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-bg p-3.5 transition-colors hover:border-[var(--line-strong)] hover:bg-raise sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="tabular whitespace-nowrap font-serif text-[clamp(1.65rem,2.85vw,2.65rem)] leading-none tracking-[-0.02em] text-fg">
                  {metric.display}
                </p>
                <ArrowUpRight
                  className="mt-0.5 h-4 w-4 shrink-0 text-fg-3 transition-colors group-hover:text-accent"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2.5">
                <p className="text-sm font-medium leading-snug text-fg">{metric.label}</p>
                {metric.plain ? (
                  <p className="mt-1 text-xs leading-snug text-fg-3">{metric.plain}</p>
                ) : null}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
