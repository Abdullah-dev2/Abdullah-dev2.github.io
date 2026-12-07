import { ArrowUp, LoaderCircle } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ANSWERS, SUGGESTED } from '../../data/answers';
import { prefersReducedMotion } from '../../lib/motion';

export interface AskBarProps {
  busy: boolean;
  onAsk: (question: string) => void;
  /** Focus the input when mounted (the sheet just opened). */
  autoFocus?: boolean;
}

const SUGGESTIONS = SUGGESTED.map((id) => ANSWERS.find((a) => a.id === id)!).filter(Boolean);
const PLACEHOLDERS = [
  'Why should we hire you?',
  'Are you open to relocation?',
  'Do you work with Arabic?',
  'What’s your biggest result?',
  'How does this site work?',
];

/** "Ask about me": a question box with suggestion chips. */
export function AskBar({ busy, onAsk, autoFocus = false }: AskBarProps) {
  const [value, setValue] = useState('');
  const [hint, setHint] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const id = useId();

  // Rotate the example question while the box is empty and unfocused.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      if (document.activeElement !== inputRef.current && !inputRef.current?.value) {
        setHint((h) => (h + 1) % PLACEHOLDERS.length);
      }
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    if (!q || busy) return;
    onAsk(q);
    setValue('');
  };

  return (
    <div className="w-full" data-print-hide="true">
      <form onSubmit={submit} role="search" aria-label="Ask about Abdullah" className="relative">
        <label htmlFor={id} className="sr-only">
          Ask a question about Abdullah
        </label>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 font-mono text-[11px] uppercase tracking-[0.14em] text-accent"
        >
          Ask
        </span>
        <input
          ref={inputRef}
          id={id}
          type="text"
          autoComplete="off"
          enterKeyHint="send"
          maxLength={160}
          value={value}
          autoFocus={autoFocus}
          placeholder={PLACEHOLDERS[hint]}
          onChange={(e) => setValue(e.target.value)}
          className="h-12 w-full rounded-full border border-[var(--line-strong)] bg-bg/85 pl-[3.6rem] pr-14 text-base text-fg backdrop-blur-md transition-colors placeholder:text-fg-3 hover:border-fg/40 focus:border-accent focus:outline-none focus-visible:outline-none sm:text-[15px]"
        />
        <button
          type="submit"
          disabled={busy || value.trim().length === 0}
          aria-label="Send question"
          className="absolute right-1.5 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-bg transition-[background-color,opacity] hover:bg-accent-soft disabled:opacity-40"
        >
          {busy ? (
            <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </form>

      <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Suggested questions">
        {SUGGESTIONS.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              disabled={busy}
              onClick={() => onAsk(a.question)}
              className="tap-target inline-flex min-h-10 items-center rounded-full border border-[var(--line)] bg-bg/70 px-3 text-[13px] text-fg-2 backdrop-blur-sm transition-colors hover:border-[var(--line-strong)] hover:text-fg disabled:opacity-50 sm:min-h-8"
            >
              {a.chip ?? a.question}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
