import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Check, Lock, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { FeaturedSystem } from '../../data/portfolio';
import { prefersReducedMotion, registerMotionPlugins } from '../../lib/motion';
import { trapFocusOnTab } from './modalFocus';

registerMotionPlugins();

export interface CaseStudyDrawerProps {
  system: FeaturedSystem | null;
  onClose: () => void;
}

/**
 * Slide-over architectural dossier displaying Problem, Architecture, Key Engineering
 * Decisions, Outcomes, Metrics, and Tech Stack with honest private-system badges.
 */
export function CaseStudyDrawer({ system, onClose }: CaseStudyDrawerProps) {
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = Boolean(system);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === 'Tab') {
        trapFocusOnTab(event, drawerRef.current);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  useGSAP(
    () => {
      if (!system || !drawerRef.current || prefersReducedMotion()) return;
      gsap.fromTo(
        drawerRef.current,
        { x: 36, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.32, ease: 'expo.out' }
      );
    },
    { scope: drawerRef, dependencies: [system?.id] }
  );

  if (!system) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        data-testid="case-study-backdrop"
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#07080A]/80 backdrop-blur-sm"
      />

      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-drawer-title"
        className="relative z-10 h-full w-full max-w-2xl overflow-y-auto border-l border-[var(--border-strong)] bg-plate p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs tabular-nums text-slate">
              {system.index}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-active)] bg-signal/10 px-3 py-1 font-mono text-xs text-bone">
              <Lock className="h-3 w-3 text-signal" aria-hidden="true" />
              <span>{system.badge}</span>
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close architecture dossier"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-steel text-slate transition-colors hover:border-[var(--border-strong)] hover:text-bone"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="case-study-drawer-title"
          className="mt-5 font-display text-2xl font-bold tracking-tight text-bone sm:text-3xl"
        >
          {system.title}
        </h2>
        <p className="mt-1.5 text-base text-slate">{system.subtitle}</p>
        <p className="mt-3 font-mono text-xs tabular-nums text-slate">
          {system.role} · {system.organization} · {system.period}
        </p>

        <div className="my-6 grid grid-cols-1 gap-4 border-y border-[var(--border-hairline)] py-4 sm:grid-cols-3">
          {system.metrics.map((metric) => (
            <div key={metric.label}>
              <p className="font-mono text-xs text-slate">{metric.label}</p>
              <p className="mt-1 font-mono text-sm font-medium tabular-nums text-telemetry">
                {metric.value}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-slate sm:text-[15px]">
          <section aria-labelledby="dossier-problem">
            <h3
              id="dossier-problem"
              className="font-display text-base font-bold text-bone"
            >
              Problem
            </h3>
            <p className="mt-2">{system.dossier.problem}</p>
          </section>

          <section aria-labelledby="dossier-architecture">
            <h3
              id="dossier-architecture"
              className="font-display text-base font-bold text-bone"
            >
              Architecture
            </h3>
            <p className="mt-2">{system.dossier.architecture}</p>
          </section>

          <section aria-labelledby="dossier-decisions">
            <h3
              id="dossier-decisions"
              className="font-display text-base font-bold text-bone"
            >
              Key Engineering Decisions
            </h3>
            <ul className="mt-2.5 space-y-2.5">
              {system.dossier.decisions.map((decision) => (
                <li key={decision} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                  />
                  <span>{decision}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="dossier-outcomes">
            <h3
              id="dossier-outcomes"
              className="font-display text-base font-bold text-bone"
            >
              Outcomes
            </h3>
            <ul className="mt-2.5 space-y-2.5">
              {system.dossier.outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-2.5 text-bone/90">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-telemetry"
                    aria-hidden="true"
                  />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="dossier-stack">
            <h3
              id="dossier-stack"
              className="font-display text-base font-bold text-bone"
            >
              Tech Stack
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {system.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[var(--border-hairline)] bg-steel px-3 py-1 font-mono text-xs text-bone"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
