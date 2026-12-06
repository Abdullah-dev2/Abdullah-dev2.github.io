import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, registerMotionPlugins } from '../../lib/motion';

registerMotionPlugins();

function isCursorEligible(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return (
    window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion()
  );
}

/**
 * Desktop-only contextual cursor reticle driven by `gsap.quickTo`.
 * Morphs into a signal vermilion pill badge when hovering `[data-cursor]` targets.
 */
export function CustomCursor() {
  const [eligible, setEligible] = useState<boolean>(() => isCursorEligible());
  const [cursorLabel, setCursorLabel] = useState<string>('');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const lastLabelRef = useRef<string>('');
  const visibleRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const pointerMql = window.matchMedia('(pointer: fine)');
    const motionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setEligible(isCursorEligible());

    sync();

    if (typeof pointerMql.addEventListener === 'function') {
      pointerMql.addEventListener('change', sync);
    }
    if (typeof motionMql.addEventListener === 'function') {
      motionMql.addEventListener('change', sync);
    }

    return () => {
      if (typeof pointerMql.removeEventListener === 'function') {
        pointerMql.removeEventListener('change', sync);
      }
      if (typeof motionMql.removeEventListener === 'function') {
        motionMql.removeEventListener('change', sync);
      }
    };
  }, []);

  useGSAP(
    () => {
      if (!eligible || !dotRef.current || !ringRef.current) return;

      const dot = dotRef.current;
      const ring = ringRef.current;

      const xDot = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3.out' });
      const yDot = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3.out' });
      const xRing = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
      const yRing = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });

      const setVisibility = (visible: boolean) => {
        if (visibleRef.current === visible) return;
        visibleRef.current = visible;
        gsap.to([dot, ring], {
          opacity: visible ? 1 : 0,
          duration: 0.18,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const handleMouseMove = (event: MouseEvent) => {
        xDot(event.clientX);
        yDot(event.clientY);
        xRing(event.clientX);
        yRing(event.clientY);
        setVisibility(true);

        const target = event.target as HTMLElement | null;
        const nextLabel =
          target?.closest<HTMLElement>('[data-cursor]')?.getAttribute('data-cursor') ??
          '';

        if (nextLabel !== lastLabelRef.current) {
          lastLabelRef.current = nextLabel;
          setCursorLabel(nextLabel);
        }
      };

      const handleMouseLeave = () => {
        setVisibility(false);
        if (lastLabelRef.current !== '') {
          lastLabelRef.current = '';
          setCursorLabel('');
        }
      };

      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      };
    },
    { scope: rootRef, dependencies: [eligible] }
  );

  useGSAP(
    () => {
      if (!eligible || !dotRef.current) return;
      gsap.to(dotRef.current, {
        scale: cursorLabel.length > 0 ? 0 : 1,
        duration: 0.14,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    },
    { scope: rootRef, dependencies: [eligible, cursorLabel] }
  );

  if (!eligible) {
    return null;
  }

  const hasLabel = cursorLabel.length > 0;

  return (
    <div
      ref={rootRef}
      data-testid="custom-cursor"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70]"
    >
      <div
        ref={dotRef}
        data-testid="custom-cursor-dot"
        className="fixed left-0 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal opacity-0 transition-[opacity,background-color] duration-150"
      />

      <div
        ref={ringRef}
        className={[
          'fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-[background-color,border-color,padding] duration-150',
          hasLabel
            ? 'border border-signal bg-signal px-3 py-1 text-void'
            : 'h-8 w-8 border border-bone/35 bg-transparent',
        ].join(' ')}
      >
        {hasLabel ? (
          <span className="block whitespace-nowrap font-mono text-[11px] font-semibold tracking-wider text-void">
            {cursorLabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
