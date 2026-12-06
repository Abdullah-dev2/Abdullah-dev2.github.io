import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  ExternalLink,
  Github,
  Lock,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SeazeraSplitLens } from '../components/simulators/SeazeraSplitLens';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import {
  LAB_PROJECTS,
  type LabCategory,
  type LabProject,
} from '../data/portfolio';
import { soundEngine } from '../lib/audio';
import { prefersReducedMotion, registerMotionPlugins } from '../lib/motion';

registerMotionPlugins();

const CATEGORIES: LabCategory[] = [
  'All',
  'AI & Agents',
  'Computer Vision',
  'Full-Stack',
];

function getBentoSpanClass(
  projectId: string,
  activeCategory: LabCategory
): string {
  switch (projectId) {
    case 'seazera':
      return 'md:col-span-2 lg:col-span-12';
    case 'anibot':
      return 'lg:col-span-7';
    case 'medical-chatbot':
      return 'lg:col-span-5';
    case 'neo-arabic-llm':
    case 'wizlly-agent':
      return 'lg:col-span-6';
    case 'nayara-abaya':
      return activeCategory === 'Full-Stack'
        ? 'md:col-span-2 lg:col-span-8'
        : 'lg:col-span-5';
    case 'yolo-gesture':
      return activeCategory === 'Computer Vision'
        ? 'md:col-span-2 lg:col-span-12'
        : 'lg:col-span-7';
    default:
      return 'lg:col-span-6';
  }
}

function renderProjectLinks(project: LabProject) {
  if (project.visibility !== 'public') return null;

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2.5">
      {project.repoUrl ? (
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="OPEN REPO"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-steel px-3.5 py-1.5 text-xs font-medium text-bone transition-colors hover:border-signal/70 hover:bg-[#1c202a]"
        >
          <Github className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
          <span>GitHub</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
        </a>
      ) : null}

      {project.liveUrl ? (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="LIVE SPACE"
          className="inline-flex items-center gap-2 rounded-full border border-telemetry/45 bg-telemetry/12 px-3.5 py-1.5 text-xs font-semibold text-telemetry transition-colors hover:border-telemetry/80 hover:bg-telemetry/20"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Live Demo</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}

/**
 * Act 03 Lab & Open-Source Bento Section: category filter bar powered by GSAP Flip
 * plus an asymmetric SpotlightCard Bento featuring the interactive Seazera split-lens
 * computer vision scanner and public/private research builds.
 */
export function MoreWorkSection() {
  const [activeCategory, setActiveCategory] = useState<LabCategory>('All');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    prefersReducedMotion()
  );

  const gridRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const flipTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const clearActiveFlipTimeline = (snapToEnd: boolean) => {
    const activeTimeline = flipTimelineRef.current;
    if (!activeTimeline) return;
    flipTimelineRef.current = null;
    try {
      if (snapToEnd) {
        activeTimeline.progress(1);
      }
      activeTimeline.kill();
    } catch {
      try {
        activeTimeline.kill();
      } catch {
        // Safe fallback in test environments without full layout metrics.
      }
    }
    if (gridRef.current) {
      const items = gridRef.current.querySelectorAll('[data-flip-id]');
      if (items.length > 0) {
        gsap.set(items, { clearProps: 'transform,opacity' });
      }
    }
  };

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

  const visibleProjects =
    activeCategory === 'All'
      ? LAB_PROJECTS
      : LAB_PROJECTS.filter((project) => project.category === activeCategory);

  const handleCategorySelect = (category: LabCategory) => {
    if (category === activeCategory) return;
    soundEngine.playTick();

    clearActiveFlipTimeline(true);

    if (!reducedMotion && !prefersReducedMotion() && gridRef.current) {
      try {
        const items = gridRef.current.querySelectorAll('[data-flip-id]');
        if (items.length > 0) {
          flipStateRef.current = Flip.getState(items);
        }
      } catch {
        flipStateRef.current = null;
      }
    } else {
      flipStateRef.current = null;
    }

    setActiveCategory(category);
  };

  useLayoutEffect(() => {
    const capturedState = flipStateRef.current;
    flipStateRef.current = null;

    if (
      !capturedState ||
      reducedMotion ||
      prefersReducedMotion() ||
      !gridRef.current
    ) {
      return;
    }

    try {
      const targets = gridRef.current.querySelectorAll('[data-flip-id]');
      if (targets.length === 0) return;

      flipTimelineRef.current = Flip.from(capturedState, {
        targets,
        duration: 0.48,
        ease: 'power3.out',
        stagger: 0.03,
        absolute: false,
        simple: true,
        onComplete: () => {
          flipTimelineRef.current = null;
        },
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { opacity: 0, scale: 0.97 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.34,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            }
          ),
      });
    } catch {
      // Safe fallback when layout measurements are unavailable (e.g. jsdom).
      flipTimelineRef.current = null;
    }

    return () => {
      clearActiveFlipTimeline(false);
    };
  }, [activeCategory, reducedMotion]);

  return (
    <section
      id="lab"
      aria-labelledby="lab-heading"
      className="relative border-t border-[var(--border-hairline)] bg-void py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 lg:pr-36">
        <header className="flex flex-col gap-6 border-b border-[var(--border-hairline)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="lab-heading"
              className="font-display text-3xl font-extrabold tracking-[-0.025em] text-bone sm:text-5xl"
            >
              Lab &amp; Open-Source{' '}
              <em className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em] text-signal">
                Research
              </em>
            </h2>
            <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-slate sm:text-base">
              Aquaculture pathology vision, Arabic dialect benchmarks, multi-agent prototypes, and open-source repositories — filterable across engineering tracks.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter lab projects by discipline"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  data-cursor="FILTER"
                  onClick={() => handleCategorySelect(category)}
                  className={[
                    'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px]',
                    isSelected
                      ? 'border-signal/75 bg-signal/15 text-bone'
                      : 'border-[var(--border-hairline)] bg-steel/60 text-slate hover:border-[var(--border-strong)] hover:text-bone',
                  ].join(' ')}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </header>

        <div
          aria-live="polite"
          className="mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums text-slate"
        >
          <span>
            Showing {visibleProjects.length} of {LAB_PROJECTS.length} builds ·{' '}
            {activeCategory}
          </span>
          <span>
            Public repositories verified · Private builds clearly marked
          </span>
        </div>

        <div
          ref={gridRef}
          className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12"
        >
          {visibleProjects.map((project) => {
            const spanClass = getBentoSpanClass(project.id, activeCategory);
            const isSeazera = project.id === 'seazera';

            if (isSeazera) {
              return (
                <SpotlightCard
                  key={project.id}
                  as="article"
                  data-flip-id={project.id}
                  className={[spanClass, 'p-5 sm:p-7'].join(' ')}
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="max-w-[65ch]">
                      <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-bone sm:text-3xl">
                        {project.title}
                      </h3>

                      <div className="mt-3 flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-active)] bg-signal/10 px-3 py-1 font-mono text-xs text-bone">
                          <Lock
                            className="h-3 w-3 shrink-0 text-signal"
                            aria-hidden="true"
                          />
                          <span>{project.badge}</span>
                        </span>
                        <span className="rounded-full border border-[var(--border-hairline)] bg-steel/80 px-2.5 py-1 font-mono text-[11px] text-slate">
                          {project.category}
                        </span>
                        {project.organization &&
                        !project.title.startsWith(project.organization) ? (
                          <span className="font-mono text-xs text-slate">
                            {project.organization}
                          </span>
                        ) : null}
                      </div>

                      <p className="mt-3.5 text-sm leading-relaxed text-slate sm:text-[15px]">
                        {project.summary}
                      </p>
                    </div>

                    {project.metrics && project.metrics.length > 0 ? (
                      <dl className="grid shrink-0 grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-3 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
                        {project.metrics.map((metric) => (
                          <div key={metric.label}>
                            <dt className="font-mono text-[11px] text-slate">
                              {metric.label}
                            </dt>
                            <dd className="mt-1 font-mono text-xs font-semibold tabular-nums text-telemetry">
                              {metric.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pb-5">
                    <ul className="space-y-1.5 text-xs leading-relaxed text-slate sm:text-[13px]">
                      {project.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-start gap-2"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-telemetry"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-[var(--border-hairline)] bg-steel/75 px-2.5 py-1 font-mono text-[11px] text-bone"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <SeazeraSplitLens embedded />
                </SpotlightCard>
              );
            }

            return (
              <SpotlightCard
                key={project.id}
                as="article"
                data-flip-id={project.id}
                className={[
                  spanClass,
                  'flex flex-col justify-between p-5 sm:p-6',
                ].join(' ')}
              >
                <div>
                  <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-bone sm:text-2xl">
                    {project.title}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {project.visibility === 'private' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-active)] bg-signal/10 px-2.5 py-1 font-mono text-[11px] text-bone">
                        <Lock
                          className="h-3 w-3 shrink-0 text-signal"
                          aria-hidden="true"
                        />
                        <span>{project.badge}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-telemetry/40 bg-telemetry/10 px-2.5 py-1 font-mono text-[11px] text-telemetry">
                        <span>{project.badge}</span>
                      </span>
                    )}

                    <span className="rounded-full border border-[var(--border-hairline)] bg-steel/80 px-2.5 py-1 font-mono text-[11px] text-slate">
                      {project.category}
                    </span>

                    {project.organization ? (
                      <span className="font-mono text-[11px] text-slate">
                        {project.organization}
                      </span>
                    ) : null}
                  </div>

                  {project.publicationNote ? (
                    <p className="mt-3 inline-flex items-center gap-2 font-mono text-xs text-telemetry">
                      <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{project.publicationNote}</span>
                    </p>
                  ) : null}

                  <p className="mt-3.5 max-w-[65ch] text-sm leading-relaxed text-slate">
                    {project.summary}
                  </p>

                  <ul className="mt-4 space-y-2 text-xs leading-relaxed text-slate sm:text-[13px]">
                    {project.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-telemetry"
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[var(--border-hairline)] bg-steel/75 px-2.5 py-1 font-mono text-[11px] text-bone"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {renderProjectLinks(project)}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
