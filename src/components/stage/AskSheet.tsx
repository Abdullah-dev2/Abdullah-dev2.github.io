import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PIPELINE_LAYERS } from '../../data/layers';
import { askNetwork, type AskResult } from '../../lib/ask';
import { AnswerPanel } from './AnswerPanel';
import { AskBar } from './AskBar';

export interface AskSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isHome?: boolean;
}

/**
 * "Ask about me" modal dialog (opened from Hero or the persistent TopBar Ask button,
 * available across every page on the site).
 */
export function AskSheet({ open, onOpenChange, isHome = true }: AskSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const answerRef = useRef<HTMLDivElement | null>(null);
  const [result, setResult] = useState<AskResult | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const isCoarsePointer =
    typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open && typeof dialog.showModal === 'function') dialog.showModal();
    if (!open && dialog.open && typeof dialog.close === 'function') dialog.close();
    if (open && !isCoarsePointer) {
      const id = window.requestAnimationFrame(() => {
        dialog.querySelector<HTMLInputElement>('input[type="text"]')?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(id);
    }
    return undefined;
  }, [open, isCoarsePointer]);

  const ask = (question: string) => {
    const r = askNetwork(question);
    setResult(r);
    setAnnouncement(r.entry ? r.entry.answer : 'No confident answer to that question.');
    window.setTimeout(() => {
      answerRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  };

  const openLayer = (layer: number) => {
    onOpenChange(false);
    if (isHome) {
      window.dispatchEvent(new CustomEvent('open-layer', { detail: layer }));
    } else {
      const meta = PIPELINE_LAYERS[layer];
      window.location.assign(meta ? `/?layer=${meta.id}#work` : '/#work');
    }
  };

  const openStudy = (slug: string) => {
    onOpenChange(false);
    if (isHome) {
      window.dispatchEvent(new CustomEvent('open-study', { detail: slug }));
    } else {
      window.location.assign(`/work/${slug}/`);
    }
  };

  const openHash = (id: string) => {
    onOpenChange(false);
    if (isHome) {
      window.requestAnimationFrame(() => {
        window.dispatchEvent(new CustomEvent('nav-section', { detail: id }));
      });
    } else {
      window.location.assign(`/#${id}`);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="ask-title"
      onClose={() => onOpenChange(false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      className="ask-dialog m-0 mt-auto w-full max-w-none rounded-t-3xl border border-b-0 border-[var(--line-strong)] bg-raise p-0 text-fg sm:m-auto sm:w-[min(32rem,calc(100vw-3rem))] sm:rounded-3xl sm:border-b"
    >
      <div className="max-h-[85dvh] overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 sm:max-h-[min(44rem,calc(100svh-3rem))] sm:p-6">
        <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--line-strong)] sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="ask-title" className="font-display text-xl font-semibold tracking-[-0.03em] text-fg sm:text-2xl">
              Ask about me
            </h2>
            <p className="mt-1 text-[13px] leading-snug text-fg-3">
              Answers come from this site’s facts, ranked in your browser. No LLM, nothing sent anywhere.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close"
            className="tap-target -mr-1 -mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-fg-2 transition-colors hover:bg-raise-2 hover:text-fg"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4">{open ? <AskBar busy={false} onAsk={ask} autoFocus={!isCoarsePointer} /> : null}</div>

        {result ? (
          <div ref={answerRef} className="mt-5 border-t border-[var(--line)] pt-5">
            <AnswerPanel
              key={`${result.query}-${result.entry?.id ?? 'none'}`}
              result={result}
              onOpenLayer={openLayer}
              onOpenStudy={openStudy}
              onOpenHash={openHash}
              onAsk={ask}
            />
          </div>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </dialog>
  );
}
