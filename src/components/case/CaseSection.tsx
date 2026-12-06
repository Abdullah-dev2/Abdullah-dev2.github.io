import type { ReactNode } from 'react';

export interface CaseSectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

export function CaseSection({ id, title, children }: CaseSectionProps) {
  return (
    <section aria-labelledby={id} className="border-b border-[var(--line)] py-8">
      <h2
        id={id}
        className="font-display text-[clamp(1.65rem,2.6vw,2.25rem)] font-semibold leading-tight tracking-[-0.03em] text-fg"
      >
        {title}
      </h2>
      <div className="mt-4 max-w-[68ch] text-base leading-relaxed text-fg-2">{children}</div>
    </section>
  );
}
