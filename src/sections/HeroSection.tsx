import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowDownRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Sparkles,
} from 'lucide-react';
import { HERO_STATS, PROFILE } from '../data/portfolio';
import { prefersReducedMotion } from '../lib/motion';
import { MagneticButton } from '../components/ui/MagneticButton';
import { triggerFluidBloom } from '../components/canvas/FluidInkCanvas';

export interface HeroSectionProps {
  onExploreWork: () => void;
  onCopyEmail: () => void;
  onSwirlInk?: () => void;
  emailCopied?: boolean;
}

export function HeroSection({
  onExploreWork,
  onCopyEmail,
  onSwirlInk,
  emailCopied = false,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('.hero-enter', {
        y: 16,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Introduction"
      className="relative z-10 pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Instant HR-friendly positioning */}
          <div className="lg:col-span-7">
            <p className="hero-enter inline-flex items-center gap-2 text-sm font-medium text-ink-secondary">
              <span
                aria-hidden="true"
                className="pulse-availability h-2 w-2 shrink-0 rounded-full bg-emerald"
              />
              <span>{PROFILE.availability}</span>
            </p>

            <h1 className="hero-enter mt-5 text-balance font-display text-[clamp(2.4rem,5.4vw,4.45rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-ink">
              {PROFILE.headline}
            </h1>

            <p className="hero-enter mt-6 max-w-[49ch] text-pretty text-base leading-relaxed text-ink-secondary sm:text-lg">
              {PROFILE.summary}
            </p>

            <div className="hero-enter mt-8 flex flex-wrap items-center gap-3">
              <MagneticButton variant="primary" onClick={onExploreWork}>
                <span>View selected work</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>

              <MagneticButton
                as="a"
                href={PROFILE.resumePath}
                download="Abdullah-Hussien-CV.pdf"
                variant="secondary"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download resume</span>
              </MagneticButton>
            </div>

            {/* Direct 1-click recruiter links above the fold */}
            <div className="hero-enter mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm text-ink-secondary">
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-cobalt hover:underline"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-cobalt hover:underline"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>GitHub</span>
              </a>

              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex items-center gap-1.5 rounded-md font-medium transition-colors hover:text-cobalt hover:underline"
              >
                {emailCopied ? (
                  <Check className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="break-all sm:break-normal">{PROFILE.email}</span>
              </button>
            </div>
          </div>

          {/* Right: Real editorial daylight portrait */}
          <div className="hero-enter lg:col-span-5">
            <figure className="mx-auto max-w-sm lg:ml-auto lg:mr-0">
              <div className="portrait-frame overflow-hidden rounded-2xl border border-white/80 bg-white p-1.5">
                <picture>
                  <source srcSet={PROFILE.portraitWebp} type="image/webp" />
                  <img
                    src={PROFILE.portraitFallback}
                    alt={PROFILE.portraitAlt}
                    width={960}
                    height={960}
                    loading="eager"
                    decoding="async"
                    className="aspect-[4/4.3] w-full rounded-xl object-cover object-top"
                  />
                </picture>
              </div>
              <figcaption className="mt-3 flex items-center justify-between gap-3 px-1 text-xs text-ink-muted">
                <span>AI Engineer · Adwat</span>
                <button
                  type="button"
                  onClick={() => (onSwirlInk ? onSwirlInk() : triggerFluidBloom())}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white/80 px-3 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-cobalt/40 hover:text-cobalt"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Swirl background</span>
                </button>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Verified outcome-first strip (4 real CV metrics) */}
        <dl className="hero-enter mt-10 grid grid-cols-2 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] bg-white/62 backdrop-blur-sm sm:mt-12 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {HERO_STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={[
                'px-4 py-5 sm:px-6',
                idx % 2 === 1 ? 'border-l border-[var(--border-hairline)] lg:border-l' : '',
              ].join(' ')}
            >
              <dt className="text-xs font-medium text-ink-muted">{stat.label}</dt>
              <dd className="mt-1.5 font-display text-2xl font-extrabold tracking-tight tabular-nums text-ink sm:text-3xl">
                {stat.value}
              </dd>
              <dd className="mt-1 text-xs text-ink-secondary">{stat.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
