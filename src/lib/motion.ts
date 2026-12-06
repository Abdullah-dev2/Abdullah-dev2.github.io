import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';

let pluginsRegistered = false;

export interface LenisController {
  lenis: Lenis;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; immediate?: boolean; duration?: number }
  ) => void;
  destroy: () => void;
}

/**
 * Registers GSAP React hook and premium motion plugins idempotently.
 */
export function registerMotionPlugins(): void {
  if (pluginsRegistered) return;
  gsap.registerPlugin(
    useGSAP,
    ScrollTrigger,
    SplitText,
    Flip,
    ScrambleTextPlugin,
    DrawSVGPlugin
  );
  pluginsRegistered = true;
}

/**
 * Checks whether the user prefers reduced motion via matchMedia.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Creates a Lenis smooth-scroll instance synchronized to GSAP's ticker
 * and ScrollTrigger, returning null when reduced motion is active.
 */
export function createLenisController(
  onScroll?: (lenis: Lenis) => void
): LenisController | null {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return null;
  }

  registerMotionPlugins();

  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
  });

  const handleScroll = () => {
    ScrollTrigger.update();
    if (onScroll) {
      onScroll(lenis);
    }
  };

  lenis.on('scroll', handleScroll);

  const tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    scrollTo: (target, options) => {
      lenis.scrollTo(target, {
        offset: options?.offset ?? 0,
        immediate: options?.immediate ?? false,
        duration: options?.duration ?? 1.1,
      });
    },
    destroy: () => {
      lenis.off('scroll', handleScroll);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
    },
  };
}
