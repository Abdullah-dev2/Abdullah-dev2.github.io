import { useId, useRef, type ReactNode, type ToggleEvent } from 'react';
import { GLOSSARY, type GlossaryKey } from '../data/glossary';

export interface TermProps {
  id: GlossaryKey;
  children?: ReactNode;
}

/**
 * Inline jargon definition powered by the native HTML Popover API.
 * Anchors neatly near the clicked word and clamps within the active dialog or viewport.
 */
export function Term({ id, children }: TermProps) {
  const entry = GLOSSARY[id];
  const uid = useId().replace(/:/g, '');
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const popRef = useRef<HTMLSpanElement | null>(null);
  if (!entry) return <>{children ?? id}</>;

  const popId = `term-${id}-${uid}`;

  const positionPopover = () => {
    const btn = btnRef.current;
    const pop = popRef.current;
    if (!btn || !pop || typeof window === 'undefined') return;

    const btnRect = btn.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const pw = popRect.width || Math.min(window.innerWidth - 24, 384);
    const ph = popRect.height || 120;

    const dialog = btn.closest('dialog[open]') as HTMLElement | null;
    const bounds = dialog ? dialog.getBoundingClientRect() : { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };

    const pad = 12;
    const minLeft = Math.max(pad, bounds.left + pad);
    const maxLeft = Math.min(window.innerWidth - pad - pw, bounds.right - pad - pw);
    const desiredLeft = btnRect.left + btnRect.width / 2 - pw / 2;
    const left = maxLeft >= minLeft ? Math.min(maxLeft, Math.max(minLeft, desiredLeft)) : minLeft;

    const minTop = Math.max(pad, bounds.top + pad);
    const maxTop = Math.min(window.innerHeight - pad - ph, bounds.bottom - pad - ph);
    const spaceBelow = Math.min(window.innerHeight, bounds.bottom) - btnRect.bottom - pad;
    const preferBelow = spaceBelow >= ph + 8 || btnRect.top < ph + 24;
    const desiredTop = preferBelow ? btnRect.bottom + 8 : btnRect.top - ph - 8;
    const top = maxTop >= minTop ? Math.min(maxTop, Math.max(minTop, desiredTop)) : minTop;

    pop.style.position = 'fixed';
    pop.style.margin = '0';
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
  };

  const onToggle = (e: ToggleEvent<HTMLSpanElement>) => {
    const state = (e as unknown as { newState?: string }).newState;
    if (state === 'open') {
      positionPopover();
      window.requestAnimationFrame(positionPopover);
    }
  };

  return (
    <span className="inline">
      <button
        ref={btnRef}
        type="button"
        popoverTarget={popId}
        data-term={id}
        className="relative z-10 inline cursor-help border-b border-dotted border-fg-3 text-inherit transition-colors hover:border-accent hover:text-fg"
      >
        {children ?? entry.term}
      </button>
      <span
        ref={popRef}
        id={popId}
        popover="auto"
        data-term-popover=""
        role="note"
        onToggle={onToggle}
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
