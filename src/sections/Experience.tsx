import { ROLES } from '../data/portfolio';

export function Experience() {
  const [lead, ...earlier] = ROLES;

  return (
    <section id="experience" aria-labelledby="experience-heading" className="relative border-t border-[var(--line)]">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-12" data-reveal>
          <h2 id="experience-heading" className="font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-none tracking-[-0.02em] lg:col-span-4">
            Experience
          </h2>
          <p className="max-w-[52ch] self-end text-lg leading-relaxed text-fg-2 lg:col-span-8">
            Production AI at Adwat since May 2026: recommendation systems, LLM applications and model
            evaluation, each measured against a baseline before it ships.
          </p>
        </div>

        {/* Current role */}
        <article className="mt-12 grid gap-10 lg:mt-14 lg:grid-cols-12" aria-labelledby="role-adwat">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start" data-reveal>
            <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-2">
              {lead.current ? <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-live" /> : null}
              {lead.period}
            </p>
            <h3 id="role-adwat" className="mt-4 font-serif text-5xl leading-none tracking-[-0.02em]">
              {lead.org}
            </h3>
            <p className="mt-3 text-[17px] text-fg">
              {lead.title}
              {lead.team ? <span className="text-fg-2"> · {lead.team}</span> : null}
            </p>
            <p className="mt-1 font-mono text-xs text-fg-3">{lead.location}</p>
            <p className="mt-6 max-w-[36ch] text-[15px] leading-relaxed text-fg-2">{lead.summary}</p>
          </div>

          <div className="lg:col-span-8">
            <ol className="border-b border-[var(--line)]">
              {lead.work?.map((item, i) => (
                <li
                  key={item.name}
                  data-reveal
                  style={{ ['--reveal-delay' as string]: `${i * 40}ms` }}
                  className="group grid gap-x-10 gap-y-4 border-t border-[var(--line)] py-7 sm:grid-cols-[1fr_auto]"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-3">{item.kind}</p>
                    <h4 className="mt-2 text-[22px] font-medium leading-snug tracking-[-0.01em] text-fg">
                      {item.name}
                    </h4>
                    <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-fg-2">{item.summary}</p>
                    <ul className="mt-4 space-y-1.5">
                      {item.points.map((point) => (
                        <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-fg">
                          <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" />
                          <span className="max-w-[60ch]">{point}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-5 font-mono text-[11px] leading-relaxed text-fg-3">
                      {item.stack.join('  /  ')}
                    </p>
                  </div>
                  {item.metric ? (
                    <div className="order-first flex items-baseline gap-3 sm:order-none sm:block sm:min-w-[9.5rem] sm:text-right">
                      <p className="font-serif text-5xl leading-none tracking-[-0.02em] text-accent tabular sm:text-6xl">
                        {item.metric.value}
                      </p>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-fg-2 sm:mt-2">
                        {item.metric.label}
                      </p>
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
            {lead.also ? (
              <p className="mt-8 max-w-[68ch] text-[15px] leading-relaxed text-fg-2" data-reveal>
                <span className="text-fg">Also at Adwat — </span>
                {lead.also}
              </p>
            ) : null}
          </div>
        </article>

        {/* Earlier roles */}
        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-3 lg:col-span-4 lg:pt-7" data-reveal>
            Teaching · 400+ students
          </h3>
          <ul className="lg:col-span-8">
            {earlier.map((role) => (
              <li
                key={role.id}
                data-reveal
                className="grid gap-2 border-t border-[var(--line)] py-5 last:border-b sm:grid-cols-[12rem_1fr] sm:gap-8"
              >
                <p className="font-mono text-xs text-fg-3 sm:pt-1">{role.period}</p>
                <div>
                  <p className="text-[17px] text-fg">
                    {role.title} <span className="text-fg-2">· {role.org}</span>
                  </p>
                  <p className="mt-1.5 max-w-[62ch] text-[15px] leading-relaxed text-fg-2">{role.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
