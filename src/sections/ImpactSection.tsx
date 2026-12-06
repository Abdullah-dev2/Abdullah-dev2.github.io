import { Download, Lock } from 'lucide-react';
import {
  ADWAT_CONFIDENTIALITY_NOTE,
  ADWAT_IMPACT_OUTCOMES,
  PROFILE,
} from '../data/portfolio';
import { SpotlightCard } from '../components/ui/SpotlightCard';

export function ImpactSection() {
  return (
    <section
      id="impact"
      aria-labelledby="impact-heading"
      className="relative z-10 py-10 sm:py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SpotlightCard as="div" className="overflow-hidden">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] p-6 sm:p-8 lg:flex-row lg:items-end">
            <div>
              <h2
                id="impact-heading"
                className="text-balance font-display text-3xl font-extrabold tracking-[-0.025em] text-ink sm:text-4xl"
              >
                Production impact at Adwat
              </h2>
              <p className="mt-2.5 max-w-[50ch] text-pretty text-base text-ink-secondary">
                Selected measured results from my work as an AI Engineer — focused on speed,
                lower inference spend, and reliable test coverage.
              </p>
            </div>

            <a
              href={PROFILE.resumePath}
              download="Abdullah-Hussien-CV.pdf"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-cobalt/50 hover:text-cobalt lg:self-auto"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full details in resume</span>
            </a>
          </div>

          <dl className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {ADWAT_IMPACT_OUTCOMES.map((item, idx) => (
              <div
                key={item.label}
                className={[
                  'flex flex-col p-6 sm:p-7',
                  idx % 2 === 1 ? 'sm:border-l sm:border-[var(--border-hairline)]' : '',
                ].join(' ')}
              >
                <dt className="mt-2 font-display text-base font-bold text-ink">
                  {item.label}
                </dt>
                <dd className="order-first font-display text-3xl font-extrabold tracking-tight tabular-nums text-cobalt sm:text-4xl">
                  {item.metric}
                </dd>
                <dd className="mt-2 max-w-[34ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                  {item.summary}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex items-start gap-2 border-t border-[var(--border-hairline)] bg-paper/75 px-6 py-3.5 text-xs text-ink-muted sm:items-center sm:px-8">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt sm:mt-0" aria-hidden="true" />
            <span>{ADWAT_CONFIDENTIALITY_NOTE}</span>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
