import { ADWAT_ROLE, ADWAT_TRACKS, EARLIER_ROLES, PROFILE } from '../data/portfolio';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative z-10 py-10 sm:py-12"
    >
      <div className="reading-sheet mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Left rail heading */}
          <div className="lg:col-span-3">
            <h2
              id="experience-heading"
              className="text-2xl font-bold tracking-[-0.025em] text-ink lg:sticky lg:top-20"
            >
              Experience
            </h2>
          </div>

          {/* Right editorial timeline */}
          <div className="lg:col-span-9">
            {/* Primary current role: Adwat */}
            <article className="border-t border-[var(--rule-strong)] pt-6">
              <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-baseline">
                <div>
                  <h3 className="text-xl font-bold tracking-[-0.02em] text-ink">
                    {ADWAT_ROLE.organization}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-navy">{ADWAT_ROLE.role}</p>
                </div>
                <div className="flex items-center gap-3 text-xs text-ink-muted sm:text-right">
                  <span className="font-mono tabular-nums">{ADWAT_ROLE.period}</span>
                  <span aria-hidden="true" className="h-3 w-px bg-[var(--rule-strong)]" />
                  <span>{ADWAT_ROLE.location}</span>
                </div>
              </div>

              <p className="mt-4 max-w-[62ch] text-pretty text-[15px] leading-relaxed text-ink-secondary">
                {ADWAT_ROLE.intro}
              </p>

              {/* High-level NDA-safe outcomes ledger */}
              <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 border-t border-[var(--rule)] pt-6 sm:grid-cols-2">
                {ADWAT_TRACKS.map((track) => (
                  <div key={track.area}>
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="text-sm font-semibold text-ink">{track.area}</h4>
                      <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-navy">
                        {track.headlineMetric}
                      </span>
                    </div>
                    <p className="mt-1.5 text-pretty text-sm leading-relaxed text-ink-secondary">
                      {track.summary}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-5 text-pretty text-xs text-ink-muted">
                Client names and internal architectures are omitted here. Complete project history
                is in the{' '}
                <a
                  href={PROFILE.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-navy underline decoration-navy/40 underline-offset-2 transition-colors hover:text-navy-hover"
                >
                  resume&nbsp;PDF
                </a>
                .
              </p>
            </article>

            {/* Earlier teaching & mentoring roles */}
            {EARLIER_ROLES.map((entry) => (
              <article
                key={entry.id}
                className="mt-6 border-t border-[var(--rule)] pt-5"
              >
                <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-baseline">
                  <div>
                    <h3 className="text-lg font-bold tracking-[-0.015em] text-ink">
                      {entry.organization}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-navy">{entry.role}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-ink-muted sm:text-right">
                    <span className="font-mono tabular-nums">{entry.period}</span>
                    <span aria-hidden="true" className="h-3 w-px bg-[var(--rule-strong)]" />
                    <span>{entry.location}</span>
                  </div>
                </div>
                <p className="mt-3 max-w-[62ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                  {entry.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
