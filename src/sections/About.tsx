import { ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import type { MouseEvent } from 'react';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  RECOGNITION,
  SKILL_GROUPS,
} from '../data/about';
import type { GlossaryKey } from '../data/glossary';
import { PIPELINE_LAYERS } from '../data/layers';
import { PROFILE } from '../data/profile';
import { TextWithTerms } from '../components/TextWithTerms';

const cardLabel = 'font-mono text-xs font-medium uppercase tracking-[0.12em] text-fg-2';

/** Maps each skill category to its matching column in the 6-layer ambient neural network. */
const SKILL_LAYER_INDEX: Record<string, number> = {
  'LLMs & agents': 3,     // 04 Agents & RAG
  'ML & vision': 2,       // 03 Models
  'Eval & fine-tuning': 4,// 05 Evaluation
  'Backend & MLOps': 5,   // 06 Production
  'Languages & web': 0,   // 01 Data
};

function slugFromHref(href?: string): string | null {
  if (!href) return null;
  const m = href.match(/^\/work\/([^/]+)\/?$/);
  return m ? m[1] : null;
}

function isModifiedClick(e: MouseEvent<HTMLAnchorElement>): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
}

export interface AboutProps {
  usedTerms: Set<GlossaryKey>;
  onOpenStudy?: (slug: string) => void;
  onPulseLayer?: (layerIndex: number) => void;
}

export function About({ usedTerms, onOpenStudy, onPulseLayer }: AboutProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative z-10 border-t border-[var(--line)] py-10 sm:py-14 lg:py-16"
    >
      <span id="summary" />
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4" data-reveal>
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-accent sm:text-[13px]">
              Background
            </p>
            <h2
              id="about-heading"
              className="mt-1.5 font-display text-[clamp(1.75rem,6vw,2.75rem)] font-bold leading-[0.98] tracking-[-0.035em] text-fg"
            >
              Experience, skills & credentials
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={PROFILE.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full bg-fg px-4 text-sm font-medium text-bg transition-colors hover:bg-white"
            >
              View résumé
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.resumePath}
              download={PROFILE.resumeFileName}
              className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-bg/75 px-4 text-sm text-fg backdrop-blur-sm transition-colors hover:border-fg"
            >
              Download PDF
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Top 2-Column Translucent Bento Grid: Experience/Education + Interactive Skills */}
        <div className="mt-5 grid gap-4 sm:mt-6 lg:grid-cols-12">
          {/* Card 1: Experience & Education Timeline */}
          <div
            data-reveal
            className="rounded-2xl border border-[var(--line-strong)] bg-bg/80 p-4 backdrop-blur-md sm:p-5 lg:col-span-6"
          >
            <h3 className={cardLabel}>Experience & education</h3>
            <ol className="mt-3 divide-y divide-[var(--line)]">
              {EXPERIENCE.map((item) => (
                <li key={item.id} className="py-3 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold leading-snug text-fg sm:text-[15px]">
                      {item.title}{' '}
                      <span className="font-normal text-fg-2">
                        — {item.org}
                        {item.team ? `, ${item.team}` : ''}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5 font-mono text-[11px] text-fg-2">
                      {item.current ? (
                        <span
                          aria-hidden="true"
                          data-testid="current-role-dot"
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-live"
                        />
                      ) : null}
                      <span>{item.period}</span>
                    </p>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-fg-2">
                    <TextWithTerms text={item.summary} used={usedTerms} />
                  </p>
                  {item.links && item.links.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {item.links.map((link) => {
                        const slug = slugFromHref(link.href);
                        return (
                          <li key={link.href}>
                            <a
                              href={link.href}
                              onClick={(e) => {
                                if (!slug || !onOpenStudy || isModifiedClick(e)) return;
                                e.preventDefault();
                                onOpenStudy(slug);
                              }}
                              className="inline-flex items-center rounded-full border border-[var(--line)] bg-raise/80 px-2.5 py-0.5 text-xs text-fg transition-colors hover:border-accent hover:text-accent"
                            >
                              {link.label}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </li>
              ))}

              <li className="pt-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold leading-snug text-fg sm:text-[15px]">
                    {EDUCATION.degree}{' '}
                    <span className="font-normal text-fg-2">— {EDUCATION.school}</span>
                  </p>
                  <p className="font-mono text-[11px] text-fg-3">{EDUCATION.period}</p>
                </div>
              </li>
            </ol>
          </div>

          {/* Card 2: Interactive Skills Matrix (pulses background neural network on hover/focus) */}
          <div
            data-reveal
            className="rounded-2xl border border-[var(--line-strong)] bg-bg/80 p-4 backdrop-blur-md sm:p-5 lg:col-span-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className={cardLabel}>Skills</h3>
              <span className="hidden font-mono text-[11px] text-fg-3 sm:inline">
                Hover a group to pulse its network layer
              </span>
            </div>
            <dl className="mt-3 divide-y divide-[var(--line)]">
              {SKILL_GROUPS.map((group) => {
                const layerIdx = SKILL_LAYER_INDEX[group.category] ?? -1;
                const layerMeta = layerIdx >= 0 ? PIPELINE_LAYERS[layerIdx] : undefined;
                return (
                  <div
                    key={group.category}
                    tabIndex={0}
                    onMouseEnter={() => onPulseLayer?.(layerIdx)}
                    onMouseLeave={() => onPulseLayer?.(-1)}
                    onFocus={() => onPulseLayer?.(layerIdx)}
                    onBlur={() => onPulseLayer?.(-1)}
                    className="group -mx-2 rounded-xl px-2 py-2.5 transition-colors first:pt-1.5 last:pb-1.5 hover:bg-raise/70 focus-visible:bg-raise/70"
                  >
                    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-fg">
                      {layerMeta ? (
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0 rounded-full transition-transform group-hover:scale-125"
                          style={{ backgroundColor: layerMeta.cssColor }}
                        />
                      ) : null}
                      {group.category}
                    </dt>
                    <dd className="mt-1 text-[13px] leading-relaxed text-fg-2">
                      {group.items.map((skill, i) => (
                        <span key={skill}>
                          {i > 0 ? (
                            <span
                              aria-hidden="true"
                              className="mx-1.5 inline-block h-1 w-1 rounded-full bg-fg-3 align-middle"
                            />
                          ) : null}
                          <TextWithTerms text={skill} used={usedTerms} />
                        </span>
                      ))}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          {/* Card 3: Compact Recognition & Certifications Strip */}
          <div
            data-reveal
            className="grid gap-5 rounded-2xl border border-[var(--line)] bg-bg/78 p-4 backdrop-blur-md sm:p-5 lg:col-span-12 lg:grid-cols-12"
          >
            <div className="lg:col-span-6">
              <h3 className={cardLabel}>Recognition</h3>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {RECOGNITION.map((item) => {
                  const slug = slugFromHref(item.internalHref);
                  return (
                    <li
                      key={item.title}
                      className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-raise/65 px-3 py-2.5"
                    >
                      <div>
                        <span className="block text-xs font-semibold text-fg">{item.title}</span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-fg-3">{item.context}</span>
                      </div>
                      {item.internalHref ? (
                        <a
                          href={item.internalHref}
                          onClick={(e) => {
                            if (!slug || !onOpenStudy || isModifiedClick(e)) return;
                            e.preventDefault();
                            onOpenStudy(slug);
                          }}
                          className="mt-1.5 inline-flex items-center text-[11px] font-medium text-accent hover:text-accent-soft"
                        >
                          View project →
                        </a>
                      ) : null}
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:text-accent-soft"
                        >
                          Verify
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <h3 className={cardLabel}>Certifications</h3>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {CERTIFICATIONS.map((item) => (
                  <li
                    key={item.title}
                    className="rounded-xl border border-[var(--line)] bg-raise/65 px-3 py-2 text-xs"
                  >
                    <span className="block font-medium text-fg">{item.title}</span>
                    <span className="block text-[11px] text-fg-3">{item.context}</span>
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
