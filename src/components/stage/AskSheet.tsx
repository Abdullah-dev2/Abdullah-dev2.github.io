import { MessageCircleQuestion, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { askNetwork, type AskResult } from '../../lib/ask';
import { AnswerPanel } from './AnswerPanel';
import { AskBar } from './AskBar';

export interface AskSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * "Ask about me": a floating button and a small dialog. Answers are
 * retrieved from this site's own facts with TF-IDF in the browser; nothing is
 * generated and nothing is sent anywhere.
 */
export function AskSheet({ open, onOpenChange }: AskSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const answerRef = useRef<HTMLDivElement | null>(null);
  const [result, setResult] = useState<AskResult | null>(null);
  const [pillVisible, setPillVisible] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const isCoarsePointer =
    typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches);

  // The hero has its own "Ask me anything" button; the pill joins once the
  // pinned first screen has scrolled away, and leaves again at Contact so it
  // never sits on top of the contact or footer links.
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const top = document.getElementById('top');
      const contact = document.getElementById('contact');
      const past = top ? top.getBoundingClientRect().bottom < window.innerHeight * 0.6 : window.scrollY > 400;
      const atEnd = contact ? contact.getBoundingClientRect().top < window.innerHeight - 24 : false;
      setPillVisible(past && !atEnd);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof dialog.showModal !== 'function') return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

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
    window.dispatchEvent(new CustomEvent('open-layer', { detail: layer }));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        aria-haspopup="dialog"
        data-print-hide="true"
        tabIndex={pillVisible ? 0 : -1}
        aria-hidden={!pillVisible}
        className={[
          'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line-strong)] bg-raise/95 px-3.5 text-sm font-medium text-fg shadow-[0_10px_40px_-10px_rgba(0,0,0,0.85)] backdrop-blur-md transition-[opacity,transform,border-color] duration-300 hover:border-accent sm:bottom-6 sm:right-6 sm:h-12 sm:pl-4 sm:pr-5',
          pillVisible && !open ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
        ].join(' ')}
      >
        <MessageCircleQuestion className="h-4 w-4 text-accent" aria-hidden="true" />
        <span>
          Ask<span className="sr-only sm:not-sr-only"> about me</span>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="ask-title"
        onClose={() => onOpenChange(false)}
        onClick={(e) => {
          // A click on the backdrop (the dialog element itself) closes it.
          if (e.target === e.currentTarget) onOpenChange(false);
        }}
        className="ask-dialog m-0 mt-auto w-full max-w-none rounded-t-3xl border border-b-0 border-[var(--line-strong)] bg-raise p-0 text-fg sm:m-auto sm:mb-6 sm:mr-6 sm:w-[min(30rem,calc(100vw-3rem))] sm:rounded-3xl sm:border-b"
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
                onAsk={ask}
              />
            </div>
          ) : null}
        </div>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </dialog>
    </>
  );
}
