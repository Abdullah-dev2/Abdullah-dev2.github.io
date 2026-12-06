import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EDUCATION,
  PUBLICATION,
  SKILL_ROWS,
} from '../data/portfolio';

export function BackgroundSection() {
  return (
    <section
      id="background"
      aria-labelledby="background-heading"
      className="relative z-10 py-10 sm:py-12"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Left rail heading */}
          <div className="lg:col-span-3">
            <h2
              id="background-heading"
              className="text-2xl font-bold tracking-[-0.025em] text-ink lg:sticky lg:top-20"
            >
              Background
            </h2>
          </div>

          <div className="space-y-8 lg:col-span-9">
            {/* Plain readable technical stack table (zero pill soup) */}
            <div className="border-t border-[var(--rule-strong)] pt-6">
              <h3 className="text-base font-bold text-ink">Technical stack</h3>
              <dl className="mt-4 divide-y divide-[var(--rule)]">
                {SKILL_ROWS.map((row) => (
                  <div
                    key={row.group}
                    className="grid grid-cols-1 gap-1.5 py-3 sm:grid-cols-12 sm:gap-6"
                  >
                    <dt className="text-sm font-medium text-ink sm:col-span-4">
                      {row.group}
                    </dt>
                    <dd className="text-pretty text-sm leading-relaxed text-ink-secondary sm:col-span-8">
                      {row.tools}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Education, published research, awards & certifications */}
            <div className="grid grid-cols-1 gap-7 border-t border-[var(--rule)] pt-6 md:grid-cols-2 md:gap-10">
              <div className="space-y-5">
                <div>
                  <h3 className="text-base font-bold text-ink">Education</h3>
                  <div className="mt-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">{EDUCATION.degree}</p>
                      <span className="font-mono text-xs tabular-nums text-ink-muted">
                        {EDUCATION.period}
                      </span>
                    </div>
                    <p className="mt-1 text-pretty text-sm text-navy">{EDUCATION.school}</p>
                    <p className="mt-1.5 text-pretty text-xs leading-relaxed text-ink-secondary">
                      {EDUCATION.note}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[var(--rule)] pt-4">
                  <h3 className="text-base font-bold text-ink">Research</h3>
                  <p className="mt-2 text-sm font-semibold text-ink">{PUBLICATION.title}</p>
                  <p className="mt-0.5 text-xs font-medium text-oxblood">{PUBLICATION.meta}</p>
                  <p className="mt-1.5 text-pretty text-xs leading-relaxed text-ink-secondary">
                    {PUBLICATION.summary}
                  </p>
                </div>

                <div className="border-t border-[var(--rule)] pt-4">
                  <h3 className="text-base font-bold text-ink">Awards</h3>
                  <ul className="mt-2 space-y-2">
                    {ACHIEVEMENTS.map((item) => (
                      <li key={item.title}>
                        <p className="text-sm font-medium text-ink">{item.title}</p>
                        <p className="text-xs text-ink-muted">{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-[var(--rule)] pt-5 md:border-t-0 md:pt-0">
                <h3 className="text-base font-bold text-ink">Certifications</h3>
                <ul className="mt-3 divide-y divide-[var(--rule)]">
                  {CERTIFICATIONS.map((cert) => (
                    <li key={cert.title} className="py-3 first:pt-0">
                      <p className="text-sm font-medium text-ink">{cert.title}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">{cert.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
