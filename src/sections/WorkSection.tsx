import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, BookOpen, Github } from 'lucide-react';
import { PROJECTS, type PortfolioProject } from '../data/portfolio';
import { prefersReducedMotion } from '../lib/motion';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { SeazeraSplitLens } from '../components/simulators/SeazeraSplitLens';
import { GestureControlDemo } from '../components/simulators/GestureControlDemo';

export interface WorkSectionProps {
  onInspectProject: (project: PortfolioProject) => void;
}

export function WorkSection({ onInspectProject }: WorkSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('.work-reveal', {
        y: 22,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        immediateRender: false,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  const seazera = PROJECTS.find((p) => p.id === 'seazera')!;
  const handGesture = PROJECTS.find((p) => p.id === 'hand-gesture')!;
  const secondary = PROJECTS.filter((p) => p.id === 'anibot' || p.id === 'medical-rag');

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="relative z-10 py-12 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="work-heading"
              className="text-balance font-display text-3xl font-extrabold tracking-[-0.025em] text-ink sm:text-4xl"
            >
              Selected projects &amp; research
            </h2>
            <p className="mt-2.5 max-w-[50ch] text-pretty text-base text-ink-secondary">
              Public builds, published research, and interactive demos you can test right here.
            </p>
          </div>
          <p className="shrink-0 text-xs font-medium text-ink-muted">
            4 public &amp; academic works
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {/* Featured 1: SeaZera with real CV metrics & flush interactive split-lens */}
          <SpotlightCard className="work-reveal overflow-hidden">
            <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:flex-row lg:items-start">
              <div>
                <p className="text-xs font-semibold text-cobalt">
                  {seazera.kind} · {seazera.year}
                </p>
                <h3 className="mt-1.5 text-balance font-display text-2xl font-bold tracking-tight text-ink">
                  {seazera.title}
                </h3>
                <p className="mt-2 max-w-[50ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                  {seazera.summary}
                </p>
                <p className="mt-3 font-mono text-xs text-ink-muted">
                  {seazera.stack.join(' · ')}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onInspectProject(seazera)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-soft px-4 py-2 text-xs font-semibold text-cobalt transition-colors hover:bg-cobalt hover:text-white"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Read overview</span>
                </button>
              </div>
            </div>

            <SeazeraSplitLens />
          </SpotlightCard>

          {/* Featured 2: Published Hand Gesture Recognition with interactive 10-gesture desk */}
          <SpotlightCard className="work-reveal overflow-hidden">
            <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:flex-row lg:items-start">
              <div>
                <p className="text-xs font-semibold text-cobalt">
                  {handGesture.kind} · {handGesture.year}
                </p>
                <h3 className="mt-1.5 text-balance font-display text-2xl font-bold tracking-tight text-ink">
                  {handGesture.title}
                </h3>
                <p className="mt-2 max-w-[50ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                  {handGesture.summary}
                </p>
                <p className="mt-3 font-mono text-xs text-ink-muted">
                  {handGesture.stack.join(' · ')}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                {handGesture.repoUrl ? (
                  <a
                    href={handGesture.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-cobalt/50 hover:text-cobalt"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View code</span>
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => onInspectProject(handGesture)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-soft px-4 py-2 text-xs font-semibold text-cobalt transition-colors hover:bg-cobalt hover:text-white"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Read overview</span>
                </button>
              </div>
            </div>

            <GestureControlDemo />
          </SpotlightCard>

          {/* Secondary Open-Source Pair: AniBot (Live HF Space) & Medical RAG Chatbot */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {secondary.map((project) => (
              <SpotlightCard
                key={project.id}
                className="work-reveal flex flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <p className="text-xs font-semibold text-cobalt">
                    {project.kind} · {project.year}
                  </p>
                  <h3 className="mt-1.5 text-balance font-display text-xl font-bold tracking-tight text-ink">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 max-w-[46ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                    {project.summary}
                  </p>

                  <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-4">
                    {project.keyStats.map((stat) => (
                      <div key={stat.label}>
                        <dt className="text-xs text-ink-muted">{stat.label}</dt>
                        <dd className="mt-0.5 font-mono text-xs font-semibold text-ink">
                          {stat.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
                  <p className="font-mono text-xs text-ink-muted">
                    {project.stack.join(' · ')}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-cobalt-bright"
                      >
                        <span>Try live demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-cobalt/50 hover:text-cobalt"
                      >
                        <Github className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View code</span>
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onInspectProject(project)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-soft px-3.5 py-2 text-xs font-semibold text-cobalt transition-colors hover:bg-cobalt hover:text-white"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Read overview</span>
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
