import { useRef, type ReactNode, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { prefersReducedMotion } from '../../lib/motion';

type Variant = 'primary' | 'secondary' | 'ghost';

interface BaseProps {
  variant?: Variant;
  className?: string;
  children: ReactNode;
}

type ButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    as?: 'button';
  };

type AnchorProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & {
    as: 'a';
    href: string;
  };

export type MagneticButtonProps = ButtonProps | AnchorProps;

const VARIANT_STYLES: Record<Variant, string> = {
  primary:
    'bg-cobalt text-white border border-cobalt hover:bg-cobalt-bright hover:border-cobalt-bright shadow-[0_1px_2px_rgba(20,22,25,0.08),0_8px_20px_-8px_rgba(27,77,126,0.45)]',
  secondary:
    'bg-white/90 text-ink border border-[var(--border-strong)] hover:border-cobalt/50 hover:bg-white shadow-[0_1px_2px_rgba(20,22,25,0.04)]',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-tint/80 hover:text-ink',
};

export function MagneticButton(props: MagneticButtonProps) {
  const { variant = 'primary', className = '', children } = props;
  const outerRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (!innerRef.current || prefersReducedMotion()) return;
      if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)')?.matches) return;
      xToRef.current = gsap.quickTo(innerRef.current, 'x', { duration: 0.35, ease: 'power3.out' });
      yToRef.current = gsap.quickTo(innerRef.current, 'y', { duration: 0.35, ease: 'power3.out' });
    },
    { scope: outerRef }
  );

  const handleMove = contextSafe((clientX: number, clientY: number) => {
    const el = outerRef.current;
    if (!el || !xToRef.current || !yToRef.current) return;
    const rect = el.getBoundingClientRect();
    const dx = ((clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 9;
    const dy = ((clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 6;
    xToRef.current(dx);
    yToRef.current(dy);
  });

  const handleLeave = contextSafe(() => {
    xToRef.current?.(0);
    yToRef.current?.(0);
  });

  const sharedClass = [
    'group relative inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-200 select-none',
    VARIANT_STYLES[variant],
    className,
  ].join(' ');

  if (props.as === 'a') {
    const { as: _as, variant: _v, className: _c, children: _ch, onMouseMove, onMouseLeave, ...rest } = props;
    return (
      <a
        {...rest}
        ref={(node) => {
          outerRef.current = node;
        }}
        className={sharedClass}
        onMouseMove={(e) => {
          handleMove(e.clientX, e.clientY);
          onMouseMove?.(e);
        }}
        onMouseLeave={(e) => {
          handleLeave();
          onMouseLeave?.(e);
        }}
      >
        <span ref={innerRef} className="inline-flex items-center gap-2">
          {children}
        </span>
      </a>
    );
  }

  const { as: _as, variant: _v, className: _c, children: _ch, type = 'button', onMouseMove, onMouseLeave, ...rest } = props;
  return (
    <button
      {...rest}
      type={type}
      ref={(node) => {
        outerRef.current = node;
      }}
      className={sharedClass}
      onMouseMove={(e) => {
        handleMove(e.clientX, e.clientY);
        onMouseMove?.(e);
      }}
      onMouseLeave={(e) => {
        handleLeave();
        onMouseLeave?.(e);
      }}
    >
      <span ref={innerRef} className="inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}
