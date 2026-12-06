import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { soundEngine } from '../../lib/audio';
import { prefersReducedMotion, registerMotionPlugins } from '../../lib/motion';

registerMotionPlugins();

export type MagneticVariant = 'primary' | 'secondary' | 'ghost';

export interface MagneticButtonProps {
  as?: 'button' | 'a';
  href?: string;
  download?: boolean | string;
  target?: string;
  rel?: string;
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type'];
  disabled?: boolean;
  onClick?: (
    event: MouseEvent<HTMLButtonElement> | MouseEvent<HTMLAnchorElement>
  ) => void;
  onMouseEnter?: (
    event: MouseEvent<HTMLButtonElement> | MouseEvent<HTMLAnchorElement>
  ) => void;
  variant?: MagneticVariant;
  cursorLabel?: string;
  strength?: number;
  className?: string;
  children: ReactNode;
  id?: string;
  title?: string;
  'aria-label'?: string;
  'aria-pressed'?: boolean;
  'aria-current'?: AnchorHTMLAttributes<HTMLAnchorElement>['aria-current'];
}

const VARIANT_CLASSES: Record<MagneticVariant, string> = {
  primary:
    'border border-signal bg-signal text-void font-semibold hover:bg-[#ff7036] hover:border-[#ff7036]',
  secondary:
    'border border-[var(--border-strong)] bg-steel text-bone font-medium hover:border-signal/60 hover:bg-[#1c202a]',
  ghost:
    'border border-[var(--border-hairline)] bg-transparent text-slate font-medium hover:text-bone hover:border-[var(--border-strong)] hover:bg-steel/70',
};

/**
 * Tactile pointer-attracted CTA. Keeps the outer hit target stationary so edge
 * hover never flickers while translating only the inner `.magnetic-inner` layer.
 */
export function MagneticButton({
  as = 'button',
  href,
  download,
  target,
  rel,
  type = 'button',
  disabled = false,
  onClick,
  onMouseEnter,
  variant = 'primary',
  cursorLabel,
  strength = 0.24,
  className = '',
  children,
  id,
  title,
  'aria-label': ariaLabel,
  'aria-pressed': ariaPressed,
  'aria-current': ariaCurrent,
}: MagneticButtonProps) {
  const outerRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (!innerRef.current || prefersReducedMotion()) return;
      xToRef.current = gsap.quickTo(innerRef.current, 'x', {
        duration: 0.3,
        ease: 'power3.out',
      });
      yToRef.current = gsap.quickTo(innerRef.current, 'y', {
        duration: 0.3,
        ease: 'power3.out',
      });
    },
    { scope: outerRef }
  );

  const handleMouseMove = contextSafe(
    (event: MouseEvent<HTMLButtonElement> | MouseEvent<HTMLAnchorElement>) => {
      if (disabled || prefersReducedMotion() || !outerRef.current) return;
      if (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        !window.matchMedia('(pointer: fine)').matches
      ) {
        return;
      }

      const rect = outerRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const deltaX = (event.clientX - (rect.left + rect.width / 2)) * strength;
      const deltaY = (event.clientY - (rect.top + rect.height / 2)) * strength;
      const clampedX = Math.max(-10, Math.min(10, deltaX));
      const clampedY = Math.max(-8, Math.min(8, deltaY));

      xToRef.current?.(clampedX);
      yToRef.current?.(clampedY);
    }
  );

  const handleMouseLeave = contextSafe(() => {
    xToRef.current?.(0);
    yToRef.current?.(0);
  });

  const handleMouseEnter = (
    event: MouseEvent<HTMLButtonElement> | MouseEvent<HTMLAnchorElement>
  ) => {
    if (!disabled) {
      soundEngine.playTick();
    }
    onMouseEnter?.(event);
  };

  const baseClasses = [
    'relative inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm leading-none',
    'transition-colors duration-200 select-none',
    'disabled:opacity-45 disabled:pointer-events-none',
    VARIANT_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const innerContent = (
    <span
      ref={innerRef}
      className="magnetic-inner pointer-events-none inline-flex items-center justify-center gap-2"
    >
      {children}
    </span>
  );

  if (as === 'a') {
    return (
      <a
        ref={(node) => {
          outerRef.current = node;
        }}
        id={id}
        href={href}
        download={download}
        target={target}
        rel={rel}
        title={title}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
        data-cursor={cursorLabel}
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={baseClasses}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      ref={(node) => {
        outerRef.current = node;
      }}
      id={id}
      type={type}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      aria-current={ariaCurrent}
      data-cursor={cursorLabel}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={baseClasses}
    >
      {innerContent}
    </button>
  );
}
