import { CERTIFICATIONS, EDUCATION, RECOGNITION, SKILL_GROUPS } from '../data/portfolio';

const label = 'font-mono text-[11px] uppercase tracking-[0.14em] text-fg-3';

export function Credentials() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="border-t border-[var(--line)]">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-4" data-reveal>
          <h2 id="skills-heading" className="font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-none tracking-[-0.02em]">
            Skills &amp; <em className="italic">credentials</em>
          </h2>

          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <h3 className={label}>Education</h3>
              <p className="mt-4 text-[17px] text-fg">{EDUCATION.degree}</p>
              <p className="mt-1 max-w-[34ch] text-[15px] leading-relaxed text-fg-2">{EDUCATION.school}</p>
              <p className="mt-1 font-mono text-xs text-fg-3">{EDUCATION.period}</p>
            </div>
            <div>
              <h3 className={label}>Recognition</h3>
              <ul className="mt-4 space-y-3">
                {RECOGNITION.map((r) => (
                  <li key={r.title}>
                    <p className="text-[15px] text-fg">{r.title}</p>
                    <p className="text-[14px] text-fg-2">{r.context}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <dl className="border-b border-[var(--line)]" data-reveal>
            {SKILL_GROUPS.map((group) => (
              <div key={group.category} className="grid gap-2 border-t border-[var(--line)] py-4 sm:grid-cols-[12rem_1fr] sm:gap-8">
                <dt className={`${label} sm:pt-1`}>{group.category}</dt>
                <dd className="text-[16px] leading-relaxed text-fg">
                  {group.items.map((item, i) => (
                    <span key={item}>
                      <span className="whitespace-nowrap">{item}</span>
                      {i < group.items.length - 1 ? (
                        <>
                          {' '}
                          <span className="px-1 text-fg-3" aria-hidden="true">·</span>{' '}
                        </>
                      ) : null}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-12" data-reveal style={{ ['--reveal-delay' as string]: '80ms' }}>
            <h3 className={label}>Certifications</h3>
            <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {CERTIFICATIONS.map((c) => (
                <li key={c.title}>
                  <p className="text-[15px] text-fg">{c.title}</p>
                  <p className="text-[14px] text-fg-2">{c.issuer}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
