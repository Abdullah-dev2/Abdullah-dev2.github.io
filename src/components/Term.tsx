import { useId, type ReactNode } from 'react';
import { GLOSSARY, type GlossaryKey } from '../data/glossary';

export interface TermProps {
  id: GlossaryKey;
  children?: ReactNode;
}

/**
 * Inline jargon definition powered by the native HTML Popover API.
 * Enter/Space opens the popover and Esc closes it with zero custom JS.
 */
export function Term({ id, children }: TermProps) {
  const entry = GLOSSARY[id];
  const uid = useId().replace(/:/g, '');
  if (!entry) return <>{children ?? id}</>;

  const popId = `term-${id}-${uid}`;
  return (
    <span className="inline">
      <button
        type="button"
        popoverTarget={popId}
        data-term={id}
        className="relative z-10 inline cursor-help border-b border-dotted border-fg-3 text-inherit transition-colors hover:border-accent hover:text-fg"
      >
        {children ?? entry.term}
      </button>
      <span
        id={popId}
        popover="auto"
        role="note"
        className="m-auto w-[min(calc(100vw-2rem),24rem)] rounded-2xl border border-[var(--line-strong)] bg-raise-2 p-4 text-left text-sm leading-relaxed text-fg shadow-2xl"
      >
        <span className="block font-mono text-xs uppercase tracking-[0.08em] text-accent">
          {entry.term}
        </span>
        <span className="mt-1.5 block text-fg">{entry.definition}</span>
        <span className="mt-2.5 block font-mono text-xs text-fg-3">
          <span className="hidden sm:inline">Press Esc or click outside to close</span>
          <span className="sm:hidden">Tap outside to close</span>
        </span>
      </span>
    </span>
  );
}
