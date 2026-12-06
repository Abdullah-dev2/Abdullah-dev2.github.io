import { useRef } from 'react';
import { ArrowDownToLine, ArrowUpRight, Check, Copy } from 'lucide-react';
import { HEADLINE_METRICS, PROFILE } from '../data/portfolio';
import { LatentSpace } from '../components/LatentSpace';
import { CountUp } from '../components/CountUp';
import type { CopyState } from '../lib/hooks';

export interface HeroProps {
  copyState: CopyState;
  onCopyEmail: () => void;
}

export function Hero({ copyState, onCopyEmail }: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-name"
      className="relative isolate overflow-hidden"
    >
      <LatentSpace sectionRef={sectionRef} />

      <div className="relative z-10 mx-auto flex max-w-[1240px] flex-col px-5 sm:px-8 lg:min-h-[max(100svh,760px)]">
        <div className="pt-[47svh] lg:flex lg:flex-1 lg:items-center lg:pt-16">
          <div className="lg:max-w-[560px] xl:max-w-[600px]">
            <div className="rise flex items-center gap-3.5" style={{ ['--d' as string]: '80ms' }}>
              <img
                src={PROFILE.avatar}
                alt={PROFILE.portraitAlt}
                width={44}
                height={44}
                className="h-11 w-11 rounded-full object-cover ring-1 ring-[var(--line-strong)]"
              />
              <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase leading-snug tracking-[0.14em] text-fg-2">
                <span aria-hidden="true" className="live-dot h-1.5 w-1.5 shrink-0 rounded-full bg-live" />
                {PROFILE.availability}
              </p>
            </div>

            <h1
              id="hero-name"
              className="rise mt-5 font-serif text-[clamp(3.6rem,8.4vw,8.25rem)] leading-[0.9] tracking-[-0.025em] text-fg"
              style={{ ['--d' as string]: '160ms' }}
            >
              {PROFILE.firstName}
              <br />
              <em className="italic text-fg/95">{PROFILE.lastName}</em>
            </h1>

            <p
              className="rise mt-7 max-w-[34ch] text-[clamp(1.15rem,1.6vw,1.4rem)] leading-[1.45] text-fg"
              style={{ ['--d' as string]: '260ms' }}
            >
              <span className="text-accent">AI engineer.</span> {PROFILE.intro}
            </p>
            <p className="rise mt-3 text-[15px] text-fg-2" style={{ ['--d' as string]: '320ms' }}>
              Now: {PROFILE.current}
            </p>

            <div className="rise mt-8 flex flex-wrap items-center gap-3" style={{ ['--d' as string]: '400ms' }}>
              <a
                href={PROFILE.resumePath}
                download={PROFILE.resumeFileName}
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-accent px-6 text-[15px] font-medium text-bg transition-[background-color,transform] duration-300 hover:bg-accent-soft active:scale-[0.98]"
              >
                Download résumé
                <ArrowDownToLine className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex h-12 items-center gap-2.5 rounded-full border border-[var(--line-strong)] px-6 text-[15px] text-fg transition-colors hover:border-fg/60 active:scale-[0.98]"
              >
                {copyState === 'copied' ? (
                  <Check className="h-4 w-4 text-live" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                {copyState === 'copied' ? 'Email copied' : 'Copy email'}
              </button>
            </div>

            <div className="rise mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] text-fg-2" style={{ ['--d' as string]: '460ms' }}>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="ulink inline-flex items-center gap-1 hover:text-fg">
                LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="ulink inline-flex items-center gap-1 hover:text-fg">
                GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span aria-live="polite" className="font-mono text-xs text-fg-3">
                {copyState === 'failed' ? PROFILE.email : ''}
              </span>
            </div>
          </div>
        </div>

        <dl
          className="rise mt-14 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-[var(--line)] pb-10 pt-6 sm:grid-cols-4 lg:mt-0 lg:max-w-[640px] lg:pb-9"
          style={{ ['--d' as string]: '560ms' }}
        >
          {HEADLINE_METRICS.map((m, i) => (
            <div key={m.label} className="flex flex-col">
              <dt className="order-2 mt-1.5 text-[13px] leading-snug text-fg">{m.label}</dt>
              <dd className="order-1 font-serif text-[2.6rem] leading-none tracking-[-0.02em] text-fg">
                <CountUp
                  value={m.value}
                  decimals={m.decimals}
                  prefix={m.prefix}
                  suffix={m.suffix}
                  grouped={m.grouped}
                  delayMs={700 + i * 90}
                />
              </dd>
              <dd className="order-3 mt-0.5 font-mono text-[11px] text-fg-3">{m.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
