import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowUpRight, CheckCircle2, Lock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AdwatGatewaySim } from '../components/simulators/AdwatGatewaySim';
import { FitOutPipelineSim } from '../components/simulators/FitOutPipelineSim';
import { GoCareSuiteSim } from '../components/simulators/GoCareSuiteSim';
import { LlmCouncilSim } from '../components/simulators/LlmCouncilSim';
import { MagneticButton } from '../components/ui/MagneticButton';
import {
  FEATURED_SYSTEMS,
  type FeaturedSystem,
  type SimulatorId,
} from '../data/portfolio';
import { soundEngine } from '../lib/audio';
import { prefersReducedMotion, registerMotionPlugins } from '../lib/motion';

registerMotionPlugins();

export interface SystemsSectionProps {
  onInspectSystem: (system: FeaturedSystem) => void;
  activeSimulatorTrigger?: Partial<Record<SimulatorId, number>>;
}

function renderSystemSimulator(
  simulatorId: SimulatorId,
  autoTriggerKey?: number
) {
  switch (simulatorId) {
    case 'adwat-gateway':
      return <AdwatGatewaySim autoTriggerKey={autoTriggerKey} />;
    case 'llm-council':
      return <LlmCouncilSim autoTriggerKey={autoTriggerKey} />;
    case 'ai-fitout':
      return <FitOutPipelineSim autoTriggerKey={autoTriggerKey} />;
    case 'gocare-suite':
      return <GoCareSuiteSim autoTriggerKey={autoTriggerKey} />;
  }
}

/**
 * Act 02 Featured Systems Section: four alternating asymmetric split stages pairing
 * interactive production architecture simulators (~58% width) with engineering dossiers (~42% width).
 */
export function SystemsSection({
  onInspectSystem,
  activeSimulatorTrigger,
}: SystemsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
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
      if (reducedMotion || prefersReducedMotion()) return;

      const stages = gsap.utils.toArray<HTMLElement>('.system-stage');
      for (const stage of stages) {
        gsap.from(stage, {
          y: 22,
          duration: 0.72,
          ease: 'expo.out',
          clearProps: 'transform',
          immediateRender: false,
          scrollTrigger: {
            trigger: stage,
            start: 'top 86%',
            once: true,
          },
        });
      }
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  return (
    <section
      id="systems"
      ref={sectionRef}
      aria-labelledby="systems-heading"
      className="relative border-t border-[var(--border-hairline)] bg-void py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 lg:pr-36">
        <header className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="systems-heading"
              className="font-display text-3xl font-extrabold tracking-[-0.025em] text-bone sm:text-5xl"
            >
              Flagship Production{' '}
              <em className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em] text-signal">
                Systems
              </em>
            </h2>
            <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-slate sm:text-base">
              Enterprise AI gateways, multi-agent deliberation councils, computational BIM engines, and sub-200ms ML commerce platforms — paired with interactive architectural simulations.
            </p>
          </div>

          <p className="shrink-0 font-mono text-xs tabular-nums text-slate">
            {FEATURED_SYSTEMS.length} Production Case Studies · Interactive Simulations
          </p>
        </header>

        <div className="divide-y divide-[var(--border-hairline)]">
          {FEATURED_SYSTEMS.map((system, idx) => {
            const simulatorFirstOnDesktop = idx % 2 === 0;
            const autoTriggerKey = activeSimulatorTrigger?.[system.simulatorId];

            return (
              <article
                key={system.id}
                aria-labelledby={`system-title-${system.id}`}
                className="system-stage py-14 first:pt-12 last:pb-0 sm:py-16 lg:py-20"
              >
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
                  {/* Narrative Dossier Column (~42% width on desktop) */}
                  <div
                    className={[
                      'lg:col-span-5',
                      simulatorFirstOnDesktop ? 'lg:order-2' : 'lg:order-1',
                    ].join(' ')}
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-sm font-semibold tabular-nums text-signal">
                        {system.index}
                      </span>
                      <h3
                        id={`system-title-${system.id}`}
                        className="font-display text-2xl font-bold tracking-[-0.02em] text-bone sm:text-3xl"
                      >
                        {system.title}
                      </h3>
                    </div>

                    <p className="mt-2 text-sm font-medium text-bone/90 sm:text-base">
                      {system.subtitle}
                    </p>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-active)] bg-signal/10 px-3 py-1 font-mono text-xs text-bone">
                        <Lock
                          className="h-3 w-3 shrink-0 text-signal"
                          aria-hidden="true"
                        />
                        <span>{system.badge}</span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate">
                        {system.organization} · {system.role} · {system.period}
                      </span>
                    </div>

                    <p className="mt-4 max-w-[65ch] text-sm leading-relaxed text-slate sm:text-[15px]">
                      {system.summary}
                    </p>

                    <dl className="mt-5 grid grid-cols-1 gap-3 border-y border-[var(--border-hairline)] py-3.5 sm:grid-cols-3">
                      {system.metrics.map((metric) => (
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

                    <ul className="mt-5 space-y-2.5 text-xs leading-relaxed text-slate sm:text-[13px]">
                      {system.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-start gap-2.5"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-telemetry"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>

                    <div
                      aria-label={`${system.title} stack`}
                      className="mt-5 flex flex-wrap gap-1.5"
                    >
                      {system.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-[var(--border-hairline)] bg-steel/75 px-2.5 py-1 font-mono text-[11px] text-bone"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6">
                      <MagneticButton
                        variant="secondary"
                        cursorLabel="INSPECT"
                        onClick={() => {
                          soundEngine.playTick();
                          onInspectSystem(system);
                        }}
                      >
                        <span>Inspect Architecture</span>
                        <ArrowUpRight
                          className="h-4 w-4 text-signal"
                          aria-hidden="true"
                        />
                      </MagneticButton>
                    </div>
                  </div>

                  {/* Interactive Simulator Stage (~58% width on desktop) */}
                  <div
                    className={[
                      'lg:col-span-7',
                      simulatorFirstOnDesktop ? 'lg:order-1' : 'lg:order-2',
                    ].join(' ')}
                  >
                    {renderSystemSimulator(system.simulatorId, autoTriggerKey)}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
