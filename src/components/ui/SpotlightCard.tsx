import { useRef, type HTMLAttributes, type ReactNode } from 'react';

export interface SpotlightCardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article' | 'section' | 'aside';
  children: ReactNode;
  className?: string;
}

export function SpotlightCard({
  as = 'article',
  children,
  className = '',
  onPointerMove,
  onPointerLeave,
  ...rest
}: SpotlightCardProps) {
  const ref = useRef<HTMLElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (el && e.pointerType === 'mouse') {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    }
    onPointerMove?.(e);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (el) {
      el.style.setProperty('--spot-x', '-300px');
      el.style.setProperty('--spot-y', '-300px');
    }
    onPointerLeave?.(e);
  };

  const Tag = as;
  return (
    <Tag
      {...rest}
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={['studio-card', className].join(' ')}
    >
      {children}
    </Tag>
  );
}
