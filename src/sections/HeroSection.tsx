import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowDownRight, Command } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { HeroFallbackSurface } from '../components/canvas/HeroFallbackSurface';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { MagneticButton } from '../components/ui/MagneticButton';
import { METRICS, PROFILE, TECH_MARQUEE } from '../data/portfolio';
import { soundEngine } from '../lib/audio';
import { prefersReducedMotion, registerMotionPlugins } from '../lib/motion';
import { canUseWebGL } from '../lib/webgl';

registerMotionPlugins();

const HeroShaderCanvas = lazy(
  () => import('../components/canvas/HeroShaderCanvas')
);

export interface HeroSectionProps {
  onExploreSystems: () => void;
  onOpenPalette: () => void;
}

/**
 * Act 01 Hero Section: asymmetric Syne + Instrument Serif editorial composition
 * anchored over a reactive 3D GLSL simplex-noise topological field, paired with
 * a 4-metric tabular telemetry strip and scroll-velocity-reactive stack marquee.
 */
export function HeroSection({
  onExploreSystems,
  onOpenPalette,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const marqueeTrackRef = useRef<HTMLDivElement | null>(null);
  const marqueeTweenRef = useRef<gsap.core.Tween | null>(null);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    prefersReducedMotion()
  );
  const [webglSupported, setWebglSupported] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setReducedMotion(mq.matches);
    handleChange();
    mq.addEventListener?.('change', handleChange);
    return () => {
      mq.removeEventListener?.('change', handleChange);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setWebglSupported(false);
      return;
    }
    setWebglSupported(canUseWebGL());
  }, [reducedMotion]);

  const { contextSafe } = useGSAP(
    (_ctx, safe) => {
      if (reducedMotion || prefersReducedMotion()) {
        marqueeTweenRef.current = null;
        return;
      }

      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      });

      const track = marqueeTrackRef.current;
      if (!track) return;

      const marqueeTween = gsap.to(track, {
        xPercent: -50,
        duration: 32,
        ease: 'none',
        repeat: -1,
      });
      marqueeTweenRef.current = marqueeTween;

      let lastY = window.scrollY;
      let lastTime = performance.now();
      let decayTween: gsap.core.Tween | null = null;

      const wrapSafe = safe ?? ((fn: () => void) => fn);
      const handleScroll = wrapSafe(() => {
        const now = performance.now();
        const dy = Math.abs(window.scrollY - lastY);
        const dt = Math.max(16, now - lastTime);
        lastY = window.scrollY;
        lastTime = now;

        const speed = dy / dt;
        const boost = Math.min(3.2, speed * 2.1);
        if (boost > 0.04) {
          marqueeTween.timeScale(1 + boost);
          decayTween?.kill();
          decayTween = gsap.to(marqueeTween, {
            timeScale: 1,
            duration: 0.7,
            ease: 'power2.out',
          });
        }
      });

      window.addEventListener('scroll', handleScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', handleScroll);
        decayTween?.kill();
        marqueeTweenRef.current = null;
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  const handleMarqueeEnter = contextSafe(() => {
    if (reducedMotion || !marqueeTweenRef.current) return;
    gsap.to(marqueeTweenRef.current, {
      timeScale: 0.35,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  });

  const handleMarqueeLeave = contextSafe(() => {
    if (reducedMotion || !marqueeTweenRef.current) return;
    gsap.to(marqueeTweenRef.current, {
      timeScale: 1,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  });

  const showWebGL = webglSupported && !reducedMotion;

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-void pt-24 sm:pt-28 lg:pt-32"
    >
      {showWebGL ? (
        <ErrorBoundary fallback={<HeroFallbackSurface />}>
          <Suspense fallback={<HeroFallbackSurface />}>
            <HeroShaderCanvas />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <HeroFallbackSurface />
      )}

      {/* Subtle directional vignette grounding bottom telemetry & keeping left copy high-contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void/40 via-transparent to-void/90"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-10 sm:px-6 lg:px-8 lg:pr-36">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-9">
            <h1 className="hero-reveal font-display text-[clamp(2.75rem,6.4vw,5.65rem)] font-extrabold leading-[0.94] tracking-[-0.03em] text-bone">
              <span className="block">{PROFILE.heroHeadlinePrefix}</span>{' '}
              <span className="block">
                <em className="font-serif text-[1.08em] font-normal italic tracking-[-0.015em] text-signal">
                  {PROFILE.heroHeadlineAccent}
                </em>{' '}
                <span>{PROFILE.heroHeadlineSuffix}</span>
              </span>
            </h1>

            <p className="hero-reveal mt-6 max-w-[62ch] text-base leading-relaxed text-slate sm:text-lg">
              {PROFILE.heroSubheadline}
            </p>

            <div className="hero-reveal mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticButton
                variant="primary"
                cursorLabel="SYSTEMS"
                onClick={() => {
                  soundEngine.playTick();
                  onExploreSystems();
                }}
                className="h-11 px-6 text-sm"
              >
                <span>Explore Systems</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>

              <MagneticButton
                variant="secondary"
                cursorLabel="PALETTE"
                onClick={() => {
                  soundEngine.playTick();
                  onOpenPalette();
                }}
                className="h-11 px-5 text-sm"
              >
                <Command className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                <span>Command Palette</span>
                <kbd className="ml-1 rounded border border-[var(--border-strong)] bg-void/75 px-1.5 py-0.5 font-mono text-[11px] text-slate tabular-nums">
                  ⌘K
                </kbd>
              </MagneticButton>
            </div>
          </div>

          <aside
            aria-label="Current role and domain"
            className="hero-reveal flex flex-col gap-1.5 border-l border-[var(--border-hairline)] pl-4 lg:col-span-3 lg:items-end lg:border-l-0 lg:border-r lg:pl-0 lg:pr-4 lg:text-right"
          >
            <p className="text-sm font-medium text-bone">{PROFILE.role}</p>
            <p className="font-mono text-xs text-slate tabular-nums">
              {PROFILE.organization} · {PROFILE.location}
            </p>
            <p className="mt-1 inline-flex items-center gap-2 font-mono text-[11px] tracking-wider text-slate">
              <span
                aria-hidden="true"
                className="pulse-telemetry h-1.5 w-1.5 rounded-full bg-telemetry"
              />
              <span>{PROFILE.domain}</span>
            </p>
          </aside>
        </div>
      </div>

      <div className="relative z-10 w-full">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 lg:pr-36">
          <dl className="hero-reveal grid grid-cols-1 border-t border-[var(--border-hairline)] sm:grid-cols-2 lg:grid-cols-4">
            {METRICS.map((metric) => (
              <div
                key={metric.id}
                className="border-b border-[var(--border-hairline)] py-4 last:border-b-0 sm:max-lg:odd:border-r sm:max-lg:odd:pr-6 sm:max-lg:even:pl-6 sm:max-lg:[&:nth-last-child(-n+2)]:border-b-0 lg:border-b-0 lg:border-r lg:px-5 lg:py-5 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
              >
                <dt className="font-mono text-xs font-medium tracking-wide text-slate">
                  {metric.label}
                </dt>
                <dd className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-bone tabular-nums sm:text-[1.75rem]">
                  {metric.value}
                </dd>
                <dd className="mt-1 text-xs leading-snug text-slate/90">
                  {metric.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div
          aria-label="Core engineering stack"
          onMouseEnter={handleMarqueeEnter}
          onMouseLeave={handleMarqueeLeave}
          className="border-t border-[var(--border-hairline)] bg-void/75 py-3.5 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        >
          <div
            ref={marqueeTrackRef}
            data-testid="hero-marquee-track"
            className={
              reducedMotion
                ? 'mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 sm:px-6'
                : 'flex w-max items-center will-change-transform'
            }
          >
            <ul
              className={
                reducedMotion
                  ? 'flex flex-wrap items-center justify-center gap-x-6 gap-y-2'
                  : 'flex shrink-0 items-center'
              }
            >
              {TECH_MARQUEE.map((item) => (
                <li
                  key={item}
                  className={
                    reducedMotion
                      ? 'inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-slate'
                      : 'inline-flex items-center gap-4 px-4 font-mono text-xs tracking-[0.14em] text-slate'
                  }
                >
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-signal/80"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {!reducedMotion ? (
              <ul aria-hidden="true" className="flex shrink-0 items-center">
                {TECH_MARQUEE.map((item) => (
                  <li
                    key={`dup-${item}`}
                    className="inline-flex items-center gap-4 px-4 font-mono text-xs tracking-[0.14em] text-slate"
                  >
                    <span className="h-1 w-1 rounded-full bg-signal/80" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
