import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';

export function ProjectsSection() {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const toggleProject = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative z-10 py-10 sm:py-12"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Left rail heading */}
          <div className="lg:col-span-3">
            <div className="lg:sticky lg:top-20">
              <h2
                id="projects-heading"
                className="text-2xl font-bold tracking-[-0.025em] text-ink"
              >
                Selected projects
              </h2>
              <p className="mt-2 max-w-[24ch] text-pretty text-sm leading-relaxed text-ink-muted">
                Selected public and academic work.
              </p>
            </div>
          </div>

          {/* Right editorial project index */}
          <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule-strong)] lg:col-span-9">
            {PROJECTS.map((project) => {
              const isOpen = expandedIds.has(project.id);
              const panelId = `project-notes-${project.id}`;
              const isThreeMetrics = project.metrics.length === 3;
              return (
                <article key={project.id} className="py-6 first:pt-5 last:pb-1">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-baseline">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-bold tracking-[-0.02em] text-ink">
                        {project.title}
                      </h3>
                      <span className="text-xs font-medium text-ink-muted">
                        {project.category}, {project.year}
                      </span>
                      {project.statusNote ? (
                        <span className="text-xs font-semibold text-navy">
                          {project.statusNote}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="-my-1.5 inline-flex items-center gap-1 py-1.5 font-semibold text-navy transition-colors hover:text-navy-hover hover:underline"
                        >
                          <span>Try live app</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                      {project.repoUrl ? (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="-my-1.5 inline-flex items-center gap-1 py-1.5 font-medium text-ink transition-colors hover:text-navy hover:underline"
                        >
                          <span>GitHub</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                        </a>
                      ) : null}
                      {!project.liveUrl && !project.repoUrl ? (
                        <span className="text-xs text-ink-muted">Capstone archive</span>
                      ) : null}
                    </div>
                  </div>

                  <p className="mt-3 max-w-[62ch] text-pretty text-[15px] leading-relaxed text-ink-secondary">
                    {project.summary}
                  </p>

                  {/* Tabular specs / test-set metrics row */}
                  <dl
                    className={[
                      'mt-5 grid gap-x-6 gap-y-3',
                      project.metrics.length === 4
                        ? 'grid-cols-2 sm:grid-cols-4'
                        : 'grid-cols-2 sm:grid-cols-3',
                    ].join(' ')}
                  >
                    {project.metrics.map((m) => (
                      <div
                        key={m.label}
                        className={isThreeMetrics ? 'last:col-span-2 sm:last:col-span-1' : undefined}
                      >
                        <dt className="text-xs text-ink-muted">{m.label}</dt>
                        <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-ink">
                          {m.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <p className="text-pretty text-xs text-ink-muted">{project.stack}</p>

                    <button
                      type="button"
                      onClick={() => toggleProject(project.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="-my-2 inline-flex shrink-0 items-center gap-1 self-start py-2.5 text-xs font-semibold text-navy transition-colors hover:text-navy-hover sm:self-auto"
                    >
                      <span>{isOpen ? 'Hide notes' : 'Engineering notes'}</span>
                      <ChevronDown
                        className={[
                          'h-3.5 w-3.5 transition-transform duration-200',
                          isOpen ? 'rotate-180' : '',
                        ].join(' ')}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Smooth inline expandable engineering notes (independent toggles, inert when closed) */}
                  <div
                    id={panelId}
                    data-open={isOpen ? 'true' : 'false'}
                    className="disclosure-body"
                    aria-hidden={!isOpen}
                    inert={!isOpen || undefined}
                  >
                    <div className="disclosure-inner">
                      <div className="mt-5 grid grid-cols-1 gap-5 border-l-2 border-navy/35 bg-surface/85 py-4 pl-4 pr-4 sm:pl-5 sm:pr-5">
                        <div>
                          <h4 className="text-xs font-semibold text-ink">Context</h4>
                          <p className="mt-1 max-w-[60ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                            {project.notes.context}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-ink">Key trade-off</h4>
                          <p className="mt-1 max-w-[60ch] text-pretty text-sm leading-relaxed text-ink-secondary">
                            {project.notes.tradeoff}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-ink">What shipped</h4>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm leading-relaxed text-ink-secondary">
                            {project.notes.shipped.map((line) => (
                              <li key={line} className="max-w-[58ch] text-pretty">
                                {line}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
