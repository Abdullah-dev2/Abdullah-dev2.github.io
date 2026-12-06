import { useEffect, useRef } from 'react';
import { ArrowUpRight, CheckCircle2, Github, X } from 'lucide-react';
import type { PortfolioProject } from '../../data/portfolio';
import { trapFocusOnTab } from './modalFocus';

export interface ProjectDrawerProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  onCloseRef.current = onClose;
  const isOpen = project !== null;

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const frameId = window.requestAnimationFrame(() => closeBtnRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === 'Tab' && drawerRef.current) {
        trapFocusOnTab(event, drawerRef.current);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/30 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current();
      }}
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-drawer-title"
        className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[var(--border-hairline)] bg-white shadow-[-16px_0_48px_-16px_rgba(20,22,25,0.2)]"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] bg-white/95 px-6 py-5 backdrop-blur-md">
          <div className="min-w-0">
            <p className="text-xs font-medium text-cobalt">
              {project.kind} · {project.year}
            </p>
            <h2
              id="project-drawer-title"
              className="mt-1 text-balance font-display text-2xl font-bold tracking-tight text-ink"
            >
              {project.title}
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">{project.subtitle}</p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => onCloseRef.current()}
            aria-label="Close project overview"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:bg-tint hover:text-ink sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 px-6 py-6">
          <dl
            className={[
              'grid grid-cols-1 gap-4 border-b border-[var(--border-hairline)] pb-6',
              project.keyStats.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3',
            ].join(' ')}
          >
            {project.keyStats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-xs text-ink-muted">{stat.label}</dt>
                <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-ink">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          <div>
            <h3 className="font-display text-base font-bold text-ink">Context</h3>
            <p className="mt-2 max-w-[54ch] text-pretty text-sm leading-relaxed text-ink-secondary">
              {project.overview.context}
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-ink">Key challenge</h3>
            <p className="mt-2 max-w-[54ch] text-pretty text-sm leading-relaxed text-ink-secondary">
              {project.overview.challenge}
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-ink">What I built</h3>
            <ul className="mt-2.5 space-y-2.5">
              {project.overview.approach.map((step) => (
                <li
                  key={step}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-cobalt"
                    aria-hidden="true"
                  />
                  <span className="max-w-[50ch] text-pretty">{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-ink">Verified outcomes</h3>
            <ul className="mt-2.5 space-y-2">
              {project.overview.results.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm font-medium leading-relaxed text-ink"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald"
                    aria-hidden="true"
                  />
                  <span className="max-w-[50ch] text-pretty">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-5">
            <p className="text-xs font-semibold text-ink-muted">Technologies used</p>
            <p className="mt-1.5 font-mono text-xs leading-relaxed text-ink-secondary">
              {project.stack.join(' · ')}
            </p>
          </div>
        </div>

        {(project.liveUrl || project.repoUrl) ? (
          <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] bg-paper px-6 py-4">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-cobalt px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cobalt-bright"
              >
                <span>Try live demo</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-cobalt/50"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>View on GitHub</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
