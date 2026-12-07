import { ArrowDown, ArrowUpRight, Check, Copy, Mail, MessageCircleQuestion } from 'lucide-react';
import type { MouseEvent, RefObject } from 'react';
import { HEADLINE, PROFILE } from '../../data/profile';
import type { CopyState } from '../../lib/hooks';

export type HeroStageState = 'hero' | 'between' | 'net';

export interface HeroStageProps {
  sectionRef: RefObject<HTMLElement | null>;
  lineRefs: RefObject<(HTMLSpanElement | null)[]>;
  stage: HeroStageState;
  particles: boolean;
  nameBy: 'pending' | 'particles' | 'dom';
  count: number;
  copyState: CopyState;
  onCopyEmail: () => void;
  onAsk: () => void;
  onJumpToWork: () => void;
  onSelectProjectSlug?: (slug: string) => void;
  onFocusSection?: () => void;
}

const withCommas = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function slugFromHref(href?: string): string | null {
  if (!href) return null;
  const m = href.match(/^\/work\/([^/]+)\/?$/);
  return m ? m[1] : null;
}

function isModifiedClick(e: MouseEvent<HTMLAnchorElement>): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
}

export function HeroStage({
  sectionRef,
  lineRefs,
  stage,
  particles,
  nameBy,
  count,
  copyState,
  onCopyEmail,
  onAsk,
  onJumpToWork,
  onSelectProjectSlug,
  onFocusSection,
}: HeroStageProps) {
  return (
    <section
      id="top"
      ref={sectionRef}
      onFocusCapture={onFocusSection}
      aria-labelledby="hero-name"
      data-stage={stage}
      data-particles={particles ? 'on' : 'off'}
      data-name={nameBy}
      className="showcase-layer showcase-hero relative z-10 flex min-h-[calc(100svh-3.5rem-1px)] flex-col sm:min-h-[calc(100svh-4rem-1px)]"
    >
      <div className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col px-4 pb-4 pt-3.5 sm:px-8 sm:pb-7 sm:pt-6 lg:pt-[max(1.5rem,5svh)]">
        <p
          className="rise flex items-center gap-2 text-[12.5px] text-fg-2 sm:text-sm"
          style={{ ['--d' as string]: '0ms' }}
        >
          <span aria-hidden="true" className="live-dot h-1.5 w-1.5 shrink-0 rounded-full bg-live" />
          {PROFILE.availabilityShort}
        </p>

        <div className="flex flex-1 flex-col justify-center py-2 sm:py-[max(0.75rem,2svh)]">
          <div className="grid items-end gap-x-12 gap-y-3 sm:gap-y-5 xl:grid-cols-[auto_minmax(0,1fr)]">
            <h1
              id="hero-name"
              className="hero-name font-display text-[clamp(2.85rem,min(19.5vw,10.5svh),5.25rem)] font-extrabold leading-[0.86] tracking-[-0.045em] text-fg sm:text-[clamp(5rem,min(15vw,21svh),13.5rem)]"
            >
              <span
                ref={(el) => {
                  lineRefs.current[0] = el;
                }}
                className="hero-name-line block w-max"
              >
                {PROFILE.firstName}
              </span>{' '}
              <span
                ref={(el) => {
                  lineRefs.current[1] = el;
                }}
                className="hero-name-line block w-max"
              >
                {PROFILE.lastName}
              </span>
            </h1>

            <div className="rise max-w-[34rem] xl:pb-[0.6rem]" style={{ ['--d' as string]: '80ms' }}>
              <p className="text-[15.5px] leading-snug text-fg sm:text-xl sm:leading-snug">{PROFILE.heroRole}</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-fg-2 sm:mt-2 sm:text-base">{PROFILE.heroValue}</p>
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5 sm:mt-5 sm:gap-2">
                <a
                  href={PROFILE.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-target inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-bg transition-colors hover:bg-accent-soft sm:px-5"
                >
                  View résumé
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <span className="inline-flex items-center gap-1.5 sm:gap-2">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="tap-target inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-bg/60 px-3.5 text-sm text-fg backdrop-blur-sm transition-colors hover:border-fg sm:gap-2 sm:px-4"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Email me
                  </a>
                  <button
                    type="button"
                    onClick={onCopyEmail}
                    aria-label={copyState === 'copied' ? 'Email address copied' : 'Copy email address'}
                    title={copyState === 'copied' ? 'Copied' : 'Copy email address'}
                    className="tap-target inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line-strong)] bg-bg/60 text-fg backdrop-blur-sm transition-colors hover:border-fg"
                  >
                    {copyState === 'copied' ? (
                      <Check className="h-4 w-4 text-live" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </span>
                <button
                  type="button"
                  onClick={onAsk}
                  className="tap-target inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line)] bg-bg/50 px-3.5 text-sm text-fg-2 backdrop-blur-sm transition-colors hover:border-[var(--line-strong)] hover:text-fg sm:border-transparent sm:bg-transparent sm:px-3 sm:backdrop-blur-none"
                >
                  <MessageCircleQuestion className="h-4 w-4 text-accent" aria-hidden="true" />
                  Ask me anything
                </button>
              </div>
            </div>
          </div>

          <p
            aria-hidden="true"
            className="hero-hint mt-2.5 w-fit text-[12px] text-fg-3 sm:mt-4 sm:text-[13px]"
          >
            <span className="text-accent">✦</span>{' '}
            {particles && count > 0 ? (
              <>
                <span className="hidden sm:inline">
                  Drawn with {withCommas(count)} live particles. Move your cursor through it, or scroll to morph through each system.
                </span>
                <span className="sm:hidden">{withCommas(count)} particles · Tap to scatter, scroll through systems.</span>
              </>
            ) : (
              <span>Interactive particle typography &amp; 3D AI system stage.</span>
            )}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:gap-5 md:flex-row md:items-end md:justify-between md:gap-6">
          <a
            href="#work"
            onClick={(e) => {
              if (isModifiedClick(e)) return;
              e.preventDefault();
              onJumpToWork();
            }}
            className="hero-scroll-mobile tap-target inline-flex items-center gap-2 self-start text-[12.5px] text-fg-3 transition-colors hover:text-fg md:hidden"
          >
            <ArrowDown className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Scroll: morph through systems
          </a>
          <ul
            id="impact"
            aria-label="Measured impact"
            className="rise grid flex-1 grid-cols-2 gap-x-4 gap-y-2.5 sm:gap-x-6 sm:gap-y-3 lg:grid-cols-4 lg:gap-x-10"
            style={{ ['--d' as string]: '160ms' }}
          >
            {HEADLINE.map((m, i) => {
              const slug = slugFromHref(m.href);
              return (
                <li key={m.label} className={i > 1 ? 'impact-extra' : ''}>
                  <a
                    href={m.href ?? '#work'}
                    onClick={(e) => {
                      if (!slug || !onSelectProjectSlug || isModifiedClick(e)) return;
                      e.preventDefault();
                      onSelectProjectSlug(slug);
                    }}
                    className="group block border-t border-[var(--line-strong)] pt-2 sm:pt-2.5"
                  >
                    <span className="block font-display text-[clamp(1.25rem,5vw,1.6rem)] font-semibold leading-none tracking-[-0.03em] text-fg tabular transition-colors group-hover:text-accent sm:text-[clamp(1.35rem,2.3vw,2rem)]">
                      {m.display}
                    </span>
                    <span className="mt-1 block text-[12px] leading-snug text-fg-2 sm:mt-1.5 sm:text-[13px]">{m.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <a
            href="#work"
            onClick={(e) => {
              if (isModifiedClick(e)) return;
              e.preventDefault();
              onJumpToWork();
            }}
            className="scroll-cue hidden shrink-0 items-center gap-3 text-[13px] text-fg-3 transition-colors hover:text-fg md:flex"
          >
            <span className="scroll-cue-line" aria-hidden="true" />
            Scroll: morph through systems
          </a>
        </div>
      </div>
    </section>
  );
}
