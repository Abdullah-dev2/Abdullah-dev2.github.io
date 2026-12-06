import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  Award,
  BadgeCheck,
  CheckCircle2,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import {
  CERTIFICATIONS,
  EDUCATION,
  HONORS,
  TIMELINE,
} from '../data/portfolio';
import { prefersReducedMotion, registerMotionPlugins } from '../lib/motion';

registerMotionPlugins();

/**
 * Act 04 Engineering Track & Credentials Section:
 * Vertical architectural timeline with a GPU-scrubbed GSAP progress spine
 * (`scaleY: 0 -> 1`) paired with dual SpotlightCard plates for Education & Honors
 * and verified technical Certifications.
 */
export function TimelineSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const spineRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    prefersReducedMotion()
  );

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setReducedMotion(mq.matches);
    handleChange();
    mq.addEventListener?.('change', handleChange);
    return () => {
      mq.removeEventListener?.('change', handleChange);
    };
  }, []);

  useGSAP(
    () => {
      const spine = spineRef.current;
      const timelineEl = timelineRef.current;
      if (!spine || !timelineEl) return;

      if (reducedMotion || prefersReducedMotion()) {
        gsap.set(spine, { scaleY: 1 });
        return;
      }

      gsap.fromTo(
        spine,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineEl,
            start: 'top 76%',
            end: 'bottom 70%',
            scrub: 0.35,
          },
        }
      );

      const plates = gsap.utils.toArray<HTMLElement>('.timeline-plate');
      for (const plate of plates) {
        gsap.from(plate, {
          y: 18,
          duration: 0.65,
          ease: 'expo.out',
          clearProps: 'transform',
          immediateRender: false,
          scrollTrigger: {
            trigger: plate,
            start: 'top 88%',
            once: true,
          },
        });
      }
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <section
      id="track"
      ref={sectionRef}
      aria-labelledby="track-heading"
      className="relative border-t border-[var(--border-hairline)] bg-void py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 lg:pr-36">
        <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="track-heading"
              className="font-display text-3xl font-extrabold tracking-[-0.025em] text-bone sm:text-5xl"
            >
              Engineering{' '}
              <em className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em] text-signal">
                Track
              </em>
            </h2>
            <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-slate sm:text-base">
              Production engineering roles, applied computer vision leadership, academic foundation in artificial intelligence, and verified credentials.
            </p>
          </div>

          <p className="shrink-0 font-mono text-xs tabular-nums text-slate">
            {TIMELINE.length} Milestones · B.Sc. AI ({EDUCATION.graduationYear})
          </p>
        </div>

        <div ref={timelineRef} className="relative mt-12">
          {/* Architectural vertical spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-3 top-6 w-[2px] overflow-hidden rounded-full bg-bone/10 sm:left-4"
          >
            <div
              ref={spineRef}
              data-testid="timeline-progress-spine"
              style={{
                transformOrigin: 'top center',
                transform: reducedMotion ? 'scaleY(1)' : undefined,
              }}
              className="h-full w-full rounded-full bg-signal will-change-transform"
            />
          </div>

          <ol className="space-y-6">
            {TIMELINE.map((item) => {
              const isActive =
                item.id === 'adwat' || /present/i.test(item.period);

              return (
                <li key={item.id} className="relative pl-9 sm:pl-12">
                  {/* Spine node marker centered over the 2px vertical rail */}
                  <span
                    aria-hidden="true"
                    className={[
                      'absolute left-[5px] top-7 flex h-4 w-4 items-center justify-center rounded-full border sm:left-[9px]',
                      isActive
                        ? 'border-telemetry/70 bg-void'
                        : 'border-[var(--border-strong)] bg-plate',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'h-2 w-2 rounded-full',
                        isActive ? 'pulse-telemetry bg-telemetry' : 'bg-signal/80',
                      ].join(' ')}
                    />
                  </span>

                  <SpotlightCard
                    as="article"
                    className={[
                      'timeline-plate p-5 sm:p-7',
                      isActive ? 'border-[var(--border-active)]' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-bone sm:text-2xl">
                          {item.organization}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-bone/90 sm:text-base">
                          {item.role}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        {isActive ? (
                          <span
                            data-testid="timeline-active-indicator"
                            className="inline-flex items-center gap-1.5 rounded-full border border-telemetry/45 bg-telemetry/10 px-2.5 py-1 font-mono text-[11px] font-medium text-telemetry"
                          >
                            <span
                              aria-hidden="true"
                              className="pulse-telemetry h-1.5 w-1.5 rounded-full bg-telemetry"
                            />
                            <span>Current Role</span>
                          </span>
                        ) : null}

                        <span className="rounded-full border border-[var(--border-hairline)] bg-steel/80 px-3 py-1 font-mono text-xs tabular-nums text-bone">
                          {item.period}
                        </span>

                        <span className="inline-flex items-center gap-1 font-mono text-xs text-slate">
                          <MapPin
                            className="h-3 w-3 shrink-0 text-signal"
                            aria-hidden="true"
                          />
                          <span>{item.location}</span>
                        </span>
                      </div>
                    </div>

                    <p className="mt-4 max-w-[65ch] text-sm leading-relaxed text-slate sm:text-[15px]">
                      {item.summary}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-[var(--border-hairline)] pt-4 text-xs leading-relaxed text-slate sm:text-[13px]">
                      {item.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-telemetry"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </SpotlightCard>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Education & Honors Plate */}
          <SpotlightCard
            as="section"
            aria-labelledby="education-honors-heading"
            className="p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
              <div className="flex items-center gap-2.5">
                <GraduationCap
                  className="h-5 w-5 shrink-0 text-signal"
                  aria-hidden="true"
                />
                <h3
                  id="education-honors-heading"
                  className="font-display text-xl font-bold tracking-[-0.02em] text-bone sm:text-2xl"
                >
                  Education &amp; Honors
                </h3>
              </div>

              <span className="rounded-full border border-[var(--border-hairline)] bg-steel/80 px-2.5 py-0.5 font-mono text-xs tabular-nums text-bone">
                {EDUCATION.graduationYear}
              </span>
            </div>

            <div className="border-b border-[var(--border-hairline)] py-5">
              <p className="font-display text-lg font-bold tracking-[-0.01em] text-bone">
                {EDUCATION.degree}
              </p>
              <p className="mt-1 text-sm font-medium text-bone/90">
                <span>{EDUCATION.faculty}</span>
                <span aria-hidden="true"> · </span>
                <span>{EDUCATION.institution}</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate sm:text-[13px]">
                {EDUCATION.focus}
              </p>
            </div>

            <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
              {HONORS.map((honor) => (
                <li key={honor.id} className="py-3.5 first:pt-1 last:pb-0">
                  <div className="flex items-start gap-2.5">
                    <Award
                      className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-bone">
                        {honor.title}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-telemetry">
                        {honor.issuer}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate sm:text-[13px]">
                        {honor.detail}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </SpotlightCard>

          {/* Certifications Plate */}
          <SpotlightCard
            as="section"
            aria-labelledby="certifications-heading"
            className="p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
              <div className="flex items-center gap-2.5">
                <BadgeCheck
                  className="h-5 w-5 shrink-0 text-telemetry"
                  aria-hidden="true"
                />
                <h3
                  id="certifications-heading"
                  className="font-display text-xl font-bold tracking-[-0.02em] text-bone sm:text-2xl"
                >
                  Certifications
                </h3>
              </div>

              <span className="font-mono text-xs tabular-nums text-slate">
                {CERTIFICATIONS.length} Verified
              </span>
            </div>

            <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert.id} className="py-3.5 first:pt-1 last:pb-0">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <p className="text-sm font-semibold text-bone">
                      {cert.title}
                    </p>
                    <span className="shrink-0 font-mono text-xs text-signal">
                      {cert.issuer}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate sm:text-[13px]">
                    {cert.focus}
                  </p>
                </li>
              ))}
            </ul>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
