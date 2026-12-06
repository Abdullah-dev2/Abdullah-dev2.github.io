import Lenis from 'lenis';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
}

/** Smooth wheel scrolling for fine pointers; returns a cleanup function. */
export function startSmoothScroll(): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {};
  if (window.matchMedia?.('(pointer: coarse)').matches) return () => {};

  const lenis = new Lenis({
    duration: 1.1,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    anchors: { offset: -64 },
  });

  let raf = 0;
  const loop = (time: number) => {
    lenis.raf(time);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    lenis.destroy();
  };
}
