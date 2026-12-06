import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, type Project } from '../data/portfolio';
import { SeazeraLens } from '../components/SeazeraLens';

function ProjectLinks({ project }: { project: Project }) {
  if (!project.liveUrl && !project.repoUrl) return null;
  return (
    <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
      {project.liveUrl ? (
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="ulink inline-flex items-center gap-1 text-accent">
          Try the live demo <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      ) : null}
      {project.repoUrl ? (
        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="ulink inline-flex items-center gap-1 text-fg">
          Source on GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}

function Meta({ project }: { project: Project }) {
  return (
    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-3">
      {project.kind} · {project.year}
    </p>
  );
}

export function Projects() {
  const [featured, ...rest] = PROJECTS;

  return (
    <section id="projects" aria-labelledby="projects-heading" className="border-t border-[var(--line)]">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-12" data-reveal>
          <h2 id="projects-heading" className="font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-none tracking-[-0.02em] lg:col-span-4">
            Projects
          </h2>
          <p className="max-w-[52ch] self-end text-lg leading-relaxed text-fg-2 lg:col-span-8">
            Research and open-source work outside the day job — computer vision, agents and retrieval.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:mt-14 lg:grid-cols-12">
          <article
            data-reveal
            aria-labelledby="project-seazera"
            className="overflow-hidden rounded-2xl border border-[var(--line)] bg-raise lg:col-span-7"
          >
            <SeazeraLens />
            <div className="border-t border-[var(--line)] p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <Meta project={featured} />
                <p className="font-mono text-[11px] text-fg-3">Illustrative frame · drag to compare</p>
              </div>
              <h3 id="project-seazera" className="mt-3 font-serif text-4xl leading-none tracking-[-0.015em]">
                {featured.title}
              </h3>
              <p className="mt-4 max-w-[58ch] text-[15px] leading-relaxed text-fg-2">{featured.summary}</p>
              <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-[var(--line)] pt-6">
                {featured.metrics.map((m) => (
                  <div key={m.label} className="flex flex-col">
                    <dt className="order-2 mt-2 font-mono text-[11px] leading-snug text-fg-3">{m.label}</dt>
                    <dd className="order-1 font-serif text-[2rem] leading-none tracking-[-0.02em] text-fg tabular">{m.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 font-mono text-[11px] text-fg-3">{featured.stack.join('  /  ')}</p>
            </div>
          </article>

          <div className="grid gap-5 lg:col-span-5">
            {rest.map((project, i) => (
              <article
                key={project.id}
                data-reveal
                style={{ ['--reveal-delay' as string]: `${(i + 1) * 80}ms` }}
                aria-labelledby={`project-${project.id}`}
                className="flex flex-col rounded-2xl border border-[var(--line)] bg-raise p-6 transition-colors duration-300 hover:border-[var(--line-strong)] sm:p-8"
              >
                <Meta project={project} />
                <h3 id={`project-${project.id}`} className="mt-3 font-serif text-[2.1rem] leading-none tracking-[-0.015em]">
                  {project.title}
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-fg-2">{project.summary}</p>
                <p className="mt-5 font-mono text-[11px] text-fg-3">{project.stack.join('  /  ')}</p>
                <div className="mt-auto">
                  <ProjectLinks project={project} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
