import { ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  RECOGNITION,
  SKILL_GROUPS,
  TEACHING_SUMMARY,
} from '../data/about';
import type { GlossaryKey } from '../data/glossary';
import { PROFILE } from '../data/profile';
import { TextWithTerms } from '../components/TextWithTerms';

const sectionLabel = 'text-[13px] font-medium uppercase tracking-[0.14em] text-fg-2';

export interface AboutProps {
  usedTerms: Set<GlossaryKey>;
}

export function About({ usedTerms }: AboutProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-[var(--line)] py-12 sm:py-16 lg:py-24"
    >
      <span id="summary" />
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4" data-reveal>
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-accent">Background</p>
            <h2
              id="about-heading"
              className="mt-2 font-display text-[clamp(2rem,8vw,4rem)] font-bold leading-[0.96] tracking-[-0.04em] text-fg sm:text-[clamp(2.25rem,4.6vw,4rem)]"
            >
              Experience, education and credentials
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={PROFILE.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-target inline-flex h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-medium text-bg transition-colors hover:bg-white"
            >
              View résumé
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.resumePath}
              download={PROFILE.resumeFileName}
              className="tap-target inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line-strong)] px-5 text-sm text-fg transition-colors hover:border-fg"
            >
              Download (PDF)
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Experience & Education */}
        <div className="mt-6 grid gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7" data-reveal>
            <h3 className={sectionLabel}>Experience and education</h3>
            <ol className="mt-3 border-b border-[var(--line)]">
              {EXPERIENCE.map((item) => (
                <li
                  key={item.id}
                  className="grid gap-1 border-t border-[var(--line)] py-2.5 sm:grid-cols-[10rem_1fr] sm:gap-5 sm:py-3.5"
                >
                  <p className="flex items-center gap-2 font-mono text-xs text-fg-2 sm:items-start sm:pt-0.5">
                    {item.current ? (
                      <span
                        aria-hidden="true"
                        data-testid="current-role-dot"
                        className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-live"
                      />
                    ) : null}
                    <span>{item.period}</span>
                  </p>
                  <div>
                    <p className="text-base font-semibold leading-snug text-fg">
                      {item.title}{' '}
                      <span className="font-normal text-fg-2">
                        — {item.org}
                        {item.team ? `, ${item.team}` : ''}
                      </span>
                    </p>
                    <p className="mt-1 text-sm leading-snug text-fg-2">
                      <TextWithTerms text={item.summary} used={usedTerms} />
                    </p>
                    {item.links && item.links.length > 0 ? (
                      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] sm:mt-2 sm:gap-x-3.5 sm:gap-y-1 sm:text-xs">
                        {item.links.map((link) => (
                          <li key={link.href}>
                            <a
                              href={link.href}
                              className="ulink inline-flex items-center py-1 text-fg underline decoration-[var(--line-strong)] underline-offset-4 hover:text-accent sm:py-0 sm:no-underline"
                            >
                              {link.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </li>
              ))}

              <li className="grid gap-1 border-t border-[var(--line)] py-2.5 sm:grid-cols-[10rem_1fr] sm:gap-5 sm:py-3.5">
                <p className="font-mono text-xs text-fg-3 sm:pt-0.5">{EDUCATION.period}</p>
                <div>
                  <p className="text-base font-semibold leading-snug text-fg">{EDUCATION.degree}</p>
                  <p className="mt-0.5 text-sm text-fg-2">{EDUCATION.school}</p>
                </div>
              </li>
            </ol>

            <p className="mt-3.5 text-sm leading-snug text-fg-2">{TEACHING_SUMMARY.text}</p>
          </div>

          <div className="space-y-6 lg:col-span-5" data-reveal>
            <div>
              <h3 className={sectionLabel}>Recognition</h3>
              <ul className="mt-2.5 space-y-1.5">
                {RECOGNITION.map((item) => (
                  <li
                    key={item.title}
                    className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line)] pb-1.5 text-sm"
                  >
                    <div>
                      <span className="font-medium text-fg">{item.title}</span>
                      <span className="block text-xs text-fg-2">{item.context}</span>
                    </div>
                    {item.internalHref ? (
                      <a
                        href={item.internalHref}
                        className="ulink inline-flex items-center py-1 text-xs text-accent underline decoration-accent/40 underline-offset-4 hover:text-accent-soft sm:py-0 sm:no-underline"
                      >
                        Project page
                      </a>
                    ) : null}
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ulink inline-flex items-center gap-1 py-1 text-xs text-accent underline decoration-accent/40 underline-offset-4 hover:text-accent-soft sm:py-0 sm:no-underline"
                      >
                        Verify
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={sectionLabel}>Certifications</h3>
              <ul className="mt-2.5 space-y-1.5">
                {CERTIFICATIONS.map((item) => (
                  <li
                    key={item.title}
                    className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line)] pb-1.5 text-sm"
                  >
                    <div>
                      <span className="font-medium text-fg">{item.title}</span>
                      <span className="block text-xs text-fg-2">{item.context}</span>
                    </div>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ulink inline-flex items-center gap-1 py-1 text-xs text-accent underline decoration-accent/40 underline-offset-4 hover:text-accent-soft sm:py-0 sm:no-underline"
                      >
                        Verify
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="mt-6 border-t border-[var(--line)] pt-5 sm:mt-8 sm:pt-7" data-reveal>
          <h3 className={sectionLabel}>Skills</h3>
          <dl className="mt-3 grid gap-x-10 gap-y-4 sm:mt-4 sm:grid-cols-2 lg:grid-cols-3">
            {SKILL_GROUPS.map((group) => (
              <div key={group.category}>
                <dt className="text-sm font-semibold text-fg">{group.category}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-fg-2">
                  {group.items.map((skill, i) => (
                    <span key={skill}>
                      {i > 0 ? (
                        <span aria-hidden="true" className="mx-2 inline-block h-1 w-1 rounded-full bg-fg-3 align-middle" />
                      ) : null}
                      <TextWithTerms text={skill} used={usedTerms} />
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
