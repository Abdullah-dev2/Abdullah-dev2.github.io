import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';

export interface CountUpProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  grouped?: boolean;
  delayMs?: number;
}

function format(n: number, decimals: number, grouped: boolean): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: grouped,
  });
}

/** Renders the final value in markup; animates up to it once on screen. */
export function CountUp({ value, decimals = 0, prefix = '', suffix = '', grouped = false, delayMs = 0 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const final = `${prefix}${format(value, decimals, grouped)}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    let raf = 0;
    let timeout = 0;
    const run = () => {
      let start = -1;
      const duration = 1500;
      const tick = (now: number) => {
        if (start < 0) start = now;
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = `${prefix}${format(value * eased, decimals, grouped)}${suffix}`;
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          io.disconnect();
          // Reset only inside a frame: if frames never arrive, the final value stays.
          raf = requestAnimationFrame(() => {
            el.textContent = `${prefix}${format(0, decimals, grouped)}${suffix}`;
            timeout = window.setTimeout(run, delayMs);
          });
        }
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [value, decimals, prefix, suffix, grouped, delayMs]);

  return (
    <span ref={ref} className="tabular" aria-label={final}>
      {final}
    </span>
  );
}
