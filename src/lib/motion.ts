import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let registered = false;

export function registerMotionPlugins(): void {
  if (registered) return;
  gsap.registerPlugin(useGSAP, ScrollTrigger);
  registered = true;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
}

export interface LenisController {
  lenis: Lenis;
  scrollTo: (target: string | HTMLElement | number, offset?: number) => void;
  destroy: () => void;
}

export function createLenisController(
  onScroll?: (scrollY: number, limit: number) => void
): LenisController | null {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return null;
  }

  registerMotionPlugins();

  const lenis = new Lenis({
    duration: 1.05,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
  });

  const handleLenisScroll = () => {
    ScrollTrigger.update();
    if (onScroll) {
      onScroll(lenis.scroll, lenis.limit);
    }
  };

  lenis.on('scroll', handleLenisScroll);

  const tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    scrollTo(target, offset = -76) {
      lenis.scrollTo(target, {
        offset,
        duration: 0.9,
      });
    },
    destroy() {
      gsap.ticker.remove(tickerCallback);
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
    },
  };
}
