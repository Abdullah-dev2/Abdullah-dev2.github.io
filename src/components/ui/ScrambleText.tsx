import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_#';

export interface ScrambleTextProps {
  text: string;
  className?: string;
  revealOnMount?: boolean;
  durationMs?: number;
  as?: 'span' | 'div' | 'code';
}

/**
 * Monospace hover/reveal glyph decoder. Starts readable by default, resolves
 * deterministically, respects `prefers-reduced-motion`, and cancels rAF on unmount.
 */
export function ScrambleText({
  text,
  className = '',
  revealOnMount = false,
  durationMs = 340,
  as = 'span',
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef<number | null>(null);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runScramble = useCallback(() => {
    if (prefersReducedMotion() || typeof window === 'undefined' || text.length === 0) {
      setDisplay(text);
      return;
    }

    stopAnimation();
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / Math.max(120, durationMs));
      const lockedCount = Math.floor(progress * text.length);

      let next = '';
      for (let i = 0; i < text.length; i += 1) {
        const ch = text[i];
        if (i < lockedCount || ch === ' ' || ch === '·' || ch === '/') {
          next += ch;
        } else {
          const glyphIndex =
            (i * 7 + Math.floor(elapsed / 28)) % GLYPHS.length;
          next += GLYPHS[glyphIndex];
        }
      }

      setDisplay(next);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setDisplay(text);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [durationMs, stopAnimation, text]);

  useEffect(() => {
    setDisplay(text);
    if (revealOnMount && !prefersReducedMotion()) {
      runScramble();
    }
    return stopAnimation;
  }, [revealOnMount, runScramble, stopAnimation, text]);

  const sharedProps = {
    'aria-label': text,
    onMouseEnter: runScramble,
    onFocus: runScramble,
    className: ['inline-block font-mono tabular-nums', className].filter(Boolean).join(' '),
  };

  if (as === 'div') {
    return <div {...sharedProps}>{display}</div>;
  }

  if (as === 'code') {
    return <code {...sharedProps}>{display}</code>;
  }

  return <span {...sharedProps}>{display}</span>;
}
