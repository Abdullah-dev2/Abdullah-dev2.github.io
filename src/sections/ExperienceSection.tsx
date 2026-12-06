import { Award, GraduationCap, ShieldCheck } from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  SKILL_GROUPS,
} from '../data/portfolio';
import { SpotlightCard } from '../components/ui/SpotlightCard';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative z-10 py-12 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2
              id="experience-heading"
              className="text-balance font-display text-3xl font-extrabold tracking-[-0.025em] text-ink sm:text-4xl"
            >
              Experience &amp; background
            </h2>
            <p className="mt-2.5 max-w-[50ch] text-pretty text-base text-ink-secondary">
              Production AI engineering paired with mentoring over 400 students in Python and
              computer vision.
            </p>
          </div>
          <p className="shrink-0 text-xs font-medium text-ink-muted">
            B.Sc. Artificial Intelligence · 2025
          </p>
        </div>

        {/* Compact, scannable hairline experience list */}
        <SpotlightCard as="div" className="mt-8 divide-y divide-[var(--border-hairline)]">
          {EXPERIENCE.map((entry) => (
            <article key={entry.id} className="grid grid-cols-1 gap-4 p-5 sm:p-6 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-medium tabular-nums text-ink-secondary">
                    {entry.period}
                  </span>
                  {entry.current ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald" />
                      Current
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-1.5 font-display text-xl font-bold text-ink">
                  {entry.organization}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-cobalt">
                  {entry.role}
                  {entry.team ? ` · ${entry.team}` : ''}
                </p>
                <p className="mt-1 text-xs text-ink-muted">{entry.location}</p>
              </div>

              <div className="lg:col-span-8">
                <p className="max-w-[52ch] text-pretty text-sm leading-relaxed text-ink">
                  {entry.summary}
                </p>
                <ul className="mt-3.5 space-y-2">
                  {entry.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt/70"
                      />
                      <span className="max-w-[52ch] text-pretty">{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </SpotlightCard>

        {/* Clean typographic technical skills matrix (zero pill soup) */}
        <SpotlightCard as="div" className="mt-6 p-5 sm:p-6">
          <h3 className="font-display text-xl font-bold text-ink">Technical toolkit</h3>
          <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-[var(--border-hairline)] pt-5 md:grid-cols-2">
            {SKILL_GROUPS.map((group) => (
              <div key={group.category} className="pb-1">
                <dt className="text-xs font-semibold text-cobalt">{group.category}</dt>
                <dd className="mt-1 max-w-[48ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                  {group.items}
                </dd>
              </div>
            ))}
          </dl>
        </SpotlightCard>

        {/* Balanced dual credential plates with unified cobalt issuer styling */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SpotlightCard as="div" className="p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-cobalt" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-ink">
                Education &amp; achievements
              </h3>
            </div>

            <div className="mt-5 border-b border-[var(--border-hairline)] pb-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-display text-base font-bold text-ink">{EDUCATION.degree}</p>
                <span className="font-mono text-xs tabular-nums text-ink-muted">
                  {EDUCATION.period}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-cobalt">{EDUCATION.school}</p>
              <p className="mt-1.5 max-w-[46ch] text-pretty text-xs leading-relaxed text-ink-secondary">
                {EDUCATION.note}
              </p>
            </div>

            <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
              {ACHIEVEMENTS.map((item) => (
                <li key={item.title} className="flex items-start gap-3 py-3 first:pt-1 last:pb-0">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs text-ink-secondary">{item.context}</p>
                  </div>
                </li>
              ))}
            </ul>
          </SpotlightCard>

          <SpotlightCard as="div" className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-cobalt" aria-hidden="true" />
                <h3 className="font-display text-xl font-bold text-ink">Certifications</h3>
              </div>
              <span className="text-xs text-ink-muted">{CERTIFICATIONS.length} completed</span>
            </div>

            <ul className="mt-5 divide-y divide-[var(--border-hairline)]">
              {CERTIFICATIONS.map((cert) => (
                <li
                  key={cert.title}
                  className="flex flex-col justify-between gap-1 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-baseline sm:gap-4"
                >
                  <span className="text-sm font-semibold text-ink">{cert.title}</span>
                  <span className="shrink-0 text-xs font-medium text-cobalt">{cert.issuer}</span>
                </li>
              ))}
            </ul>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
