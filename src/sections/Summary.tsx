import { ArrowDownToLine, ArrowUpRight, Check, Copy } from 'lucide-react';
import {
  CERTIFICATIONS,
  EDUCATION,
  HEADLINE_METRICS,
  PROFILE,
  PROJECTS,
  RECOGNITION,
  ROLES,
  SKILL_GROUPS,
} from '../data/portfolio';
import { CountUp } from '../components/CountUp';
import type { CopyState } from '../lib/hooks';

const label = 'font-mono text-[11px] uppercase tracking-[0.14em] text-fg-3';

export interface SummaryProps {
  copyState: CopyState;
  onCopyEmail: () => void;
}

function External({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="ulink inline-flex items-center gap-1 text-fg hover:text-accent">
      {children}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

export function Summary({ copyState, onCopyEmail }: SummaryProps) {
  const [current, ...earlier] = ROLES;

  return (
    <section id="summary" aria-labelledby="summary-heading" className="relative z-10 border-t border-[var(--line)] bg-bg">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-24">
        {/* Who, what, how to reach */}
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <p className={label}>The 60-second version</p>
            <h2 id="summary-heading" className="mt-4 font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-none tracking-[-0.02em]">
              Abdullah in <em className="italic">60 seconds</em>
            </h2>
            <div className="mt-7 flex items-center gap-3.5">
              <img
                src={PROFILE.avatar}
                alt=""
                width={48}
                height={48}
                loading="lazy"
                className="h-12 w-12 rounded-full object-cover ring-1 ring-[var(--line-strong)]"
              />
              <div>
                <p className="text-[17px] text-fg">
                  {PROFILE.role} · {current.org}
                </p>
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-2">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-live" />
                  {PROFILE.availability}
                </p>
              </div>
            </div>
            <p className="mt-6 max-w-[44ch] text-[17px] leading-relaxed text-fg-2">{PROFILE.intro}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={PROFILE.resumePath}
                download={PROFILE.resumeFileName}
                className="inline-flex h-11 items-center gap-2.5 rounded-full bg-accent px-5 text-[15px] font-medium text-bg transition-colors hover:bg-accent-soft"
              >
                Download résumé
                <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex h-11 items-center gap-2.5 rounded-full border border-[var(--line-strong)] px-5 text-[15px] text-fg transition-colors hover:border-fg/60"
              >
                {copyState === 'copied' ? (
                  <Check className="h-4 w-4 text-live" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                {copyState === 'copied' ? 'Email copied' : 'Copy email'}
              </button>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
              <External href={PROFILE.linkedinUrl}>LinkedIn</External>
              <External href={PROFILE.githubUrl}>GitHub</External>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] lg:col-span-7" data-reveal>
            {HEADLINE_METRICS.map((m, i) => (
              <div key={m.label} className="flex flex-col bg-bg p-5 sm:p-7">
                <dt className="order-2 mt-2 text-[14px] leading-snug text-fg">{m.label}</dt>
                <dd className="order-1 font-serif text-[clamp(2.6rem,5vw,3.6rem)] leading-none tracking-[-0.02em] text-fg">
                  <CountUp
                    value={m.value}
                    decimals={m.decimals}
                    prefix={m.prefix}
                    suffix={m.suffix}
                    grouped={m.grouped}
                    delayMs={i * 90}
                  />
                </dd>
                <dd className="order-3 mt-1 font-mono text-[11px] text-fg-3">{m.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Experience and projects */}
        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7" data-reveal>
            <h3 className={label}>Experience &amp; education</h3>
            <ol className="mt-4 border-b border-[var(--line)]">
              <li className="grid gap-1.5 border-t border-[var(--line)] py-5 sm:grid-cols-[10.5rem_1fr] sm:gap-6">
                <p className="flex items-center gap-2 font-mono text-xs text-fg-2 sm:pt-1">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-live" />
                  {current.period}
                </p>
                <div>
                  <p className="text-[17px] text-fg">
                    {current.title} <span className="text-fg-2">· {current.org}, {current.team}</span>
                  </p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-fg-2">
                    {current.work?.map((w) => w.name).join(' · ')} · AI platform frontend
                  </p>
                </div>
              </li>
              {earlier.map((role) => (
                <li key={role.id} className="grid gap-1.5 border-t border-[var(--line)] py-5 sm:grid-cols-[10.5rem_1fr] sm:gap-6">
                  <p className="font-mono text-xs text-fg-3 sm:pt-1">{role.period}</p>
                  <div>
                    <p className="text-[17px] text-fg">
                      {role.title} <span className="text-fg-2">· {role.org}</span>
                    </p>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-fg-2">{role.summary}</p>
                  </div>
                </li>
              ))}
              <li className="grid gap-1.5 border-t border-[var(--line)] py-5 sm:grid-cols-[10.5rem_1fr] sm:gap-6">
                <p className="font-mono text-xs text-fg-3 sm:pt-1">{EDUCATION.period}</p>
                <div>
                  <p className="text-[17px] text-fg">{EDUCATION.degree}</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-fg-2">{EDUCATION.school}</p>
                </div>
              </li>
            </ol>
          </div>

          <div className="lg:col-span-5" data-reveal style={{ ['--reveal-delay' as string]: '80ms' }}>
            <h3 className={label}>Projects</h3>
            <ul className="mt-4 border-b border-[var(--line)]">
              {PROJECTS.map((p) => (
                <li key={p.id} className="border-t border-[var(--line)] py-5">
                  <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-[17px] text-fg">{p.title}</span>
                    <span className="font-mono text-[11px] text-fg-3">
                      {p.kind} · {p.year}
                    </span>
                  </p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-fg-2">{p.short}</p>
                  {p.liveUrl || p.repoUrl ? (
                    <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
                      {p.liveUrl ? <External href={p.liveUrl}>Live demo</External> : null}
                      {p.repoUrl ? <External href={p.repoUrl}>Source</External> : null}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Skills and credentials */}
        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7" data-reveal>
            <h3 className={label}>Skills</h3>
            <dl className="mt-4 border-b border-[var(--line)]">
              {SKILL_GROUPS.map((group) => (
                <div key={group.category} className="grid gap-1.5 border-t border-[var(--line)] py-3.5 sm:grid-cols-[10.5rem_1fr] sm:gap-6">
                  <dt className="font-mono text-xs text-fg-3 sm:pt-0.5">{group.category}</dt>
                  <dd className="text-[15px] leading-relaxed text-fg">
                    {group.items.map((item, i) => (
                      <span key={item}>
                        <span className="whitespace-nowrap">{item}</span>
                        {i < group.items.length - 1 ? (
                          <>
                            {' '}
                            <span className="px-0.5 text-fg-3" aria-hidden="true">·</span>{' '}
                          </>
                        ) : null}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1" data-reveal style={{ ['--reveal-delay' as string]: '80ms' }}>
            <div>
              <h3 className={label}>Recognition</h3>
              <ul className="mt-4 space-y-2.5">
                {RECOGNITION.map((r) => (
                  <li key={r.title} className="text-[15px] leading-snug">
                    <span className="text-fg">{r.title}</span> <span className="text-fg-2">· {r.context}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={label}>Certifications</h3>
              <ul className="mt-4 space-y-2.5">
                {CERTIFICATIONS.map((c) => (
                  <li key={c.title} className="text-[15px] leading-snug">
                    <span className="text-fg">{c.title}</span> <span className="text-fg-2">· {c.issuer}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
