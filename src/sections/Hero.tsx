import { ArrowDown, ArrowDownToLine, ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { PROFILE } from '../data/profile';
import type { LayerId } from '../data/types';
import type { CopyState } from '../lib/hooks';
import { PipelineHero } from '../components/PipelineHero';
import { Term } from '../components/Term';

export interface HeroProps {
  copyState: CopyState;
  onCopyEmail: () => void;
  onSelectLayer: (layerId: LayerId) => void;
}

export function Hero({ copyState, onCopyEmail, onSelectLayer }: HeroProps) {
  return (
    <section id="top" aria-labelledby="hero-name" className="relative">
      <div className="mx-auto max-w-[1240px] px-5 pt-5 pb-10 sm:px-8 sm:pt-7 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-8 lg:pb-10">
        <div className="lg:col-span-6">
          <div className="flex items-center gap-3">
            <img
              src={PROFILE.avatar}
              alt={PROFILE.portraitAlt}
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-[var(--line-strong)]"
            />
            <p className="flex items-center gap-2 font-mono text-xs leading-snug tracking-[0.04em] text-fg-2">
              <span aria-hidden="true" className="live-dot h-1.5 w-1.5 shrink-0 rounded-full bg-live" />
              <span>{PROFILE.availability}</span>
            </p>
          </div>

          <h1
            id="hero-name"
            className="rise mt-4 font-serif text-[clamp(3rem,6.4vw,6rem)] leading-[0.92] tracking-[-0.025em] text-fg"
            style={{ ['--d' as string]: '0ms' }}
          >
            {PROFILE.firstName}{' '}
            <span className="block italic text-fg/95">{PROFILE.lastName}</span>
          </h1>

          <div className="rise mt-4 space-y-2.5" style={{ ['--d' as string]: '60ms' }}>
            <p className="max-w-[54ch] text-base leading-relaxed text-fg sm:text-lg">
              {PROFILE.heroRole}
            </p>
            <p className="max-w-[56ch] text-base leading-relaxed text-fg-2">
              {PROFILE.heroValue}
            </p>
            <p className="max-w-[58ch] text-sm leading-relaxed text-fg-2">
              Latest: co-led the GoCare recommendation-engine rewrite.{' '}
              <Term id="p50">Median latency</Term> cut by up to 50× (230 ms → 4.6 ms); peak
              throughput 16.5 → 214 <Term id="rps">requests per second</Term>.
            </p>
          </div>

          <div
            className="rise mt-5 flex flex-wrap items-center gap-2 sm:gap-2.5"
            style={{ ['--d' as string]: '120ms' }}
          >
            <a
              href={PROFILE.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-target inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-medium text-bg transition-colors hover:bg-accent-soft sm:gap-2 sm:px-5"
            >
              View résumé
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={PROFILE.resumePath}
              download={PROFILE.resumeFileName}
              aria-label="Download résumé (PDF)"
              title="Download résumé (PDF)"
              className="tap-target inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg transition-colors hover:border-fg"
            >
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={`mailto:${PROFILE.email}`}
              className="tap-target inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 text-sm text-fg transition-colors hover:border-fg sm:gap-2 sm:px-5"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email me
            </a>

            <button
              type="button"
              onClick={onCopyEmail}
              aria-label={copyState === 'copied' ? 'Email address copied' : 'Copy email address'}
              title={copyState === 'copied' ? 'Copied' : 'Copy email address'}
              className="tap-target inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line-strong)] text-fg transition-colors hover:border-fg"
            >
              {copyState === 'copied' ? (
                <Check className="h-4 w-4 text-live" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-fg-2">
            <a
              href="#work"
              className="ulink inline-flex min-h-8 items-center gap-1 text-fg hover:text-accent"
            >
              See the work <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ulink inline-flex min-h-8 items-center gap-1 hover:text-fg"
            >
              LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ulink inline-flex min-h-8 items-center gap-1 hover:text-fg"
            >
              GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-5 lg:col-span-6 lg:mt-0">
          <PipelineHero onSelectLayer={onSelectLayer} />
        </div>
      </div>
    </section>
  );
}
