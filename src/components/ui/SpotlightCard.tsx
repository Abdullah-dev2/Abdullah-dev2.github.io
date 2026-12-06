import { useRef, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

export interface SpotlightCardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article' | 'section';
  children: ReactNode;
}

/**
 * Hardware plate with pointer-tracked radial hairline highlight updated via CSS
 * custom properties (`--spot-x` / `--spot-y`) with zero React re-renders.
 */
export function SpotlightCard({
  as = 'div',
  className = '',
  children,
  onMouseMove,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (!prefersReducedMotion() && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      cardRef.current.style.setProperty('--spot-x', `${x}px`);
      cardRef.current.style.setProperty('--spot-y', `${y}px`);
    }
    onMouseMove?.(event);
  };

  const mergedClassName = ['spotlight-surface', className].filter(Boolean).join(' ');

  if (as === 'article') {
    return (
      <article
        ref={(node) => {
          cardRef.current = node;
        }}
        onMouseMove={handleMouseMove}
        className={mergedClassName}
        {...rest}
      >
        {children}
      </article>
    );
  }

  if (as === 'section') {
    return (
      <section
        ref={(node) => {
          cardRef.current = node;
        }}
        onMouseMove={handleMouseMove}
        className={mergedClassName}
        {...rest}
      >
        {children}
      </section>
    );
  }

  return (
    <div
      ref={(node) => {
        cardRef.current = node;
      }}
      onMouseMove={handleMouseMove}
      className={mergedClassName}
      {...rest}
    >
      {children}
    </div>
  );
}
