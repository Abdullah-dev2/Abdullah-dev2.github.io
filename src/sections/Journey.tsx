import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowDownToLine } from 'lucide-react';
import { CHAPTERS, OUTRO, PIPELINE_LAYERS, PROFILE, type Chapter } from '../data/portfolio';
import { prefersReducedMotion } from '../lib/motion';

const RATE = 214;

/** Counts requests at the production rate while the chapter is on screen. */
function LiveCounter() {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    let timer = 0;
    let start = 0;
    let carried = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          start = performance.now();
          timer = window.setInterval(() => {
            setCount(carried + Math.floor(((performance.now() - start) / 1000) * RATE));
          }, 100);
        } else if (timer) {
          carried += Math.floor(((performance.now() - start) / 1000) * RATE);
          window.clearInterval(timer);
          timer = 0;
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <p ref={ref} className="mt-5 font-mono text-[12px] text-fg-2">
      <span className="live-dot mr-2 inline-block h-1.5 w-1.5 rounded-full bg-live align-middle" aria-hidden="true" />
      At that rate: <span className="tabular text-fg">{count.toLocaleString('en-US')}</span> requests since you got here
    </p>
  );
}

function rgb(color: [number, number, number]): string {
  return `rgb(${color.map((c) => Math.round(c * 255)).join(' ')})`;
}

function ChapterSection({ chapter, total }: { chapter: Chapter; total: number }) {
  const layer = PIPELINE_LAYERS[chapter.stage - 1];
  const headingId = `chapter-${chapter.id}-title`;
  return (
    <section
      id={`chapter-${chapter.id}`}
      data-stage={chapter.stage}
      aria-labelledby={headingId}
      className="relative z-10 flex min-h-[100svh] items-end lg:min-h-[86svh] lg:items-center"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        <div className="relative isolate pb-14 pt-[50svh] lg:max-w-[440px] lg:py-24 xl:max-w-[480px]" data-reveal>
          {/* Phones: fade the scene out behind the text so it stays readable. */}
          <div
            aria-hidden="true"
            className="absolute inset-x-[-1.25rem] bottom-0 top-[calc(50svh-5rem)] -z-10 bg-[linear-gradient(to_bottom,transparent,var(--color-bg)_5rem)] lg:hidden"
          />
          <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-2">
            <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: layer ? rgb(layer.color) : undefined }} />
            {String(chapter.stage).padStart(2, '0')} / {String(total).padStart(2, '0')} · {chapter.layer}
          </p>
          <h2 id={headingId} className="mt-4 font-serif text-[clamp(2.4rem,4.6vw,4rem)] leading-[0.98] tracking-[-0.02em] text-fg">
            {chapter.title}
          </h2>
          <p className="mt-5 max-w-[40ch] text-[17px] leading-relaxed text-fg-2">{chapter.body}</p>
          <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 sm:flex sm:flex-wrap sm:gap-x-10">
            {chapter.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className="order-2 mt-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3">{stat.label}</dt>
                <dd className="order-1 font-serif text-[2.5rem] leading-none tracking-[-0.02em] text-accent tabular sm:text-[2.9rem]">{stat.value}</dd>
              </div>
            ))}
          </dl>
          {chapter.id === 'production' ? <LiveCounter /> : null}
          <p className="mt-5 font-mono text-[11px] text-fg-3 lg:hidden">{chapter.caption}</p>
        </div>
      </div>
    </section>
  );
}

export function Journey() {
  return (
    <>
      {CHAPTERS.map((chapter) => (
        <ChapterSection key={chapter.id} chapter={chapter} total={CHAPTERS.length} />
      ))}

      <section
        id="chapter-outro"
        data-stage={CHAPTERS.length + 1}
        aria-labelledby="outro-title"
        className="relative z-10 flex min-h-[100svh] items-end lg:min-h-[86svh] lg:items-center"
      >
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <div className="relative isolate pb-16 pt-[50svh] lg:max-w-[480px] lg:py-24" data-reveal>
            <div
              aria-hidden="true"
              className="absolute inset-x-[-1.25rem] bottom-0 top-[calc(50svh-5rem)] -z-10 bg-[linear-gradient(to_bottom,transparent,var(--color-bg)_5rem)] lg:hidden"
            />
            <h2 id="outro-title" className="font-serif text-[clamp(2.6rem,5vw,4.4rem)] leading-[0.98] tracking-[-0.02em]">
              {OUTRO.title}
            </h2>
            <p className="mt-5 max-w-[40ch] text-[17px] leading-relaxed text-fg-2">{OUTRO.body}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#summary"
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-accent px-6 text-[15px] font-medium text-bg transition-colors hover:bg-accent-soft"
              >
                Read the 60-second version
                <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.resumePath}
                download={PROFILE.resumeFileName}
                className="inline-flex h-12 items-center gap-2.5 rounded-full border border-[var(--line-strong)] px-6 text-[15px] text-fg transition-colors hover:border-fg/60"
              >
                Download résumé
                <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
