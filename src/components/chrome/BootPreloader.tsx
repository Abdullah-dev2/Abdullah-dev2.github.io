import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, registerMotionPlugins } from '../../lib/motion';

registerMotionPlugins();

const BOOT_STORAGE_KEY = 'ah_boot_seen';

export interface BootPreloaderProps {
  onComplete: () => void;
}

function shouldBypassPreloader(): boolean {
  if (prefersReducedMotion()) return true;
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(BOOT_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

/**
 * First-visit hardware initialization curtain (~0.75s tabular 00 -> 100 count +
 * geometric AH foundry trace). Skips immediately on repeat session loads or
 * when `prefers-reduced-motion` is active.
 */
export function BootPreloader({ onComplete }: BootPreloaderProps) {
  const [dismissed, setDismissed] = useState<boolean>(() => shouldBypassPreloader());
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const framePathRef = useRef<SVGPathElement | null>(null);
  const glyphPathRef = useRef<SVGPathElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (dismissed && !completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current();
    }
  }, [dismissed]);

  useGSAP(
    () => {
      if (dismissed || !overlayRef.current) return;

      const paths = [framePathRef.current, glyphPathRef.current].filter(
        (node): node is SVGPathElement => node !== null
      );

      paths.forEach((path) => {
        if (typeof path.getTotalLength === 'function') {
          const length = path.getTotalLength();
          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
        }
      });

      const counterState = { value: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          try {
            window.sessionStorage.setItem(BOOT_STORAGE_KEY, '1');
          } catch {
            // Ignore storage restrictions in private browsing contexts
          }
          setDismissed(true);
          if (!completedRef.current) {
            completedRef.current = true;
            onCompleteRef.current();
          }
        },
      });

      tl.to(
        counterState,
        {
          value: 100,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            if (counterRef.current) {
              counterRef.current.textContent = String(
                Math.round(counterState.value)
              ).padStart(2, '0');
            }
          },
        },
        0
      );

      if (paths.length > 0) {
        tl.to(
          paths,
          {
            strokeDashoffset: 0,
            duration: 0.48,
            ease: 'power2.out',
            stagger: 0.06,
          },
          0
        );
      }

      tl.to(
        overlayRef.current,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          opacity: 0,
          duration: 0.26,
          ease: 'expo.inOut',
        },
        0.52
      );
    },
    { scope: overlayRef, dependencies: [dismissed] }
  );

  if (dismissed) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      data-testid="boot-preloader"
      role="status"
      aria-label="Initializing portfolio"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-void px-6 select-none"
    >
      <div className="flex flex-col items-center gap-6">
        <svg
          width="68"
          height="68"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="text-bone"
        >
          <path
            ref={framePathRef}
            d="M14 4H50A10 10 0 0 1 60 14V50A10 10 0 0 1 50 60H14A10 10 0 0 1 4 50V14A10 10 0 0 1 14 4Z"
            stroke="#F4F0E8"
            strokeOpacity="0.24"
            strokeWidth="1.75"
          />
          <path
            ref={glyphPathRef}
            d="M16 46L29.25 18L42.5 46M22.8 35.5H35.7"
            stroke="#F4F0E8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="47" cy="43" r="3.5" fill="#FF5C1A" />
        </svg>

        <div className="flex items-baseline gap-2 font-mono tabular-nums">
          <span
            ref={counterRef}
            className="text-4xl font-semibold tracking-tight text-bone sm:text-5xl"
          >
            00
          </span>
          <span className="text-sm text-signal">%</span>
        </div>

        <p className="font-mono text-xs tracking-widest text-slate">
          ABDULLAH HUSSIEN · FOUNDRY INIT
        </p>
      </div>
    </div>
  );
}
