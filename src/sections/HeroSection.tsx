import { ArrowUpRight, Check, Copy, Download } from 'lucide-react';
import { HERO_METRICS, PROFILE } from '../data/portfolio';

export interface HeroSectionProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
  copyError: boolean;
}

export function HeroSection({ onCopyEmail, emailCopied, copyError }: HeroSectionProps) {
  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative z-10 flex flex-col justify-center pb-10 pt-20 sm:pb-12 sm:pt-24 lg:min-h-[min(92svh,700px)] lg:pb-12 lg:pt-24"
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-8 lg:gap-12">
          {/* Left editorial column with soft invisible-edge reading veil */}
          <div className="hero-prose-veil -mx-4 px-4 py-3 md:col-span-7 lg:col-span-8">
            {/* Compact mobile portrait lockup so full face + intro + metrics fit cleanly on 360px/390px screens */}
            <div className="mb-5 flex items-center gap-4 md:hidden">
              <div className="portrait-mat h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-white bg-white p-0.5">
                <picture>
                  <source srcSet={PROFILE.portraitWebp} type="image/webp" />
                  <img
                    src={PROFILE.portraitFallback}
                    alt={PROFILE.portraitAlt}
                    width={160}
                    height={160}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full rounded-[6px] object-cover object-top"
                  />
                </picture>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">
                  {PROFILE.role} at {PROFILE.currentOrg}
                </p>
                <p className="mt-0.5 text-xs text-ink-secondary">{PROFILE.location}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{PROFILE.workMode}</p>
              </div>
            </div>

            {/* Quiet tablet/desktop location bar */}
            <p className="hidden flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-secondary md:flex">
              <span className="font-medium text-ink">{PROFILE.location}</span>
              <span aria-hidden="true" className="h-3.5 w-px bg-[var(--rule-strong)]" />
              <span>{PROFILE.workMode}</span>
            </p>

            <h1 className="text-balance text-[clamp(2.25rem,5.2vw,3.85rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-ink md:mt-4">
              {PROFILE.name}
            </h1>

            <p className="mt-3 max-w-[44ch] text-pretty text-lg font-medium leading-[1.38] tracking-[-0.015em] text-ink sm:mt-4 sm:text-[1.35rem]">
              {PROFILE.lead}
            </p>

            <p className="mt-3 max-w-[56ch] text-pretty text-[15px] leading-relaxed text-ink-secondary sm:text-base">
              {PROFILE.bio}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7">
              <a
                href={PROFILE.resumePath}
                download="Abdullah-Hussien-CV.pdf"
                className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-hover active:scale-[0.98]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Download resume</span>
              </a>

              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex items-center gap-2 rounded-md border border-[var(--rule-strong)] bg-surface/90 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-navy/50 hover:text-navy active:scale-[0.98]"
              >
                {emailCopied ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
                    <span>Email copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Copy email</span>
                  </>
                )}
              </button>
            </div>

            {copyError ? (
              <p
                role="alert"
                className="mt-2.5 text-xs font-medium text-oxblood"
              >
                Clipboard access was blocked. Copy manually:{' '}
                <span className="font-mono select-all">{PROFILE.email}</span>
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-secondary">
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-ink transition-colors hover:text-navy hover:underline"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-ink transition-colors hover:text-navy hover:underline"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="font-mono text-[13px] text-ink-secondary transition-colors hover:text-navy hover:underline"
              >
                {PROFILE.email}
              </a>
            </div>
          </div>

          {/* Right editorial portrait with integrated white plate caption (prevents background tick overlap) */}
          <figure className="hidden md:col-span-5 md:block lg:col-span-4">
            <div className="portrait-mat ml-auto max-w-[290px] overflow-hidden rounded-lg border border-white bg-white p-1.5 pb-2.5 lg:max-w-[305px]">
              <picture>
                <source srcSet={PROFILE.portraitWebp} type="image/webp" />
                <img
                  src={PROFILE.portraitFallback}
                  alt={PROFILE.portraitAlt}
                  width={960}
                  height={960}
                  loading="eager"
                  decoding="async"
                  className="aspect-[4/4.4] w-full rounded-[5px] object-cover object-top"
                />
              </picture>
              <figcaption className="mt-2 flex items-center justify-between px-1 text-xs text-ink-muted">
                <span>
                  {PROFILE.role}, {PROFILE.currentOrg}
                </span>
                <span className="font-mono tabular-nums">B.Sc. 2025</span>
              </figcaption>
            </div>
          </figure>
        </div>

        {/* Open-paper hairline key metrics strip */}
        <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[var(--rule)] bg-paper/82 py-4 backdrop-blur-[2px] sm:mt-9 md:grid-cols-4 md:gap-x-8 md:py-5">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="flex flex-col">
              <dt className="text-xs font-medium text-ink-secondary">{metric.label}</dt>
              <dd className="order-first font-mono text-2xl font-medium tracking-[-0.03em] tabular-nums text-ink sm:text-[1.65rem]">
                {metric.value}
              </dd>
              <dd className="mt-0.5 text-xs text-ink-muted">{metric.note}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
