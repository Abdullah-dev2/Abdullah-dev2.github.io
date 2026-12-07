import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import { PROFILE } from '../data/profile';

export function NotFoundPage() {
  useEffect(() => {
    document.title = `Page not found — ${PROFILE.name}`;
  }, []);

  return (
    <section
      id="top"
      aria-labelledby="not-found-heading"
      className="mx-auto flex min-h-[65vh] max-w-[720px] flex-col justify-center px-5 py-20 sm:px-8"
    >
      <p className="font-mono text-xs uppercase tracking-[0.08em] text-accent">404</p>
      <h1
        id="not-found-heading"
        className="mt-3 font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-none tracking-[-0.04em] text-fg"
      >
        Page not found
      </h1>
      <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-fg-2">
        That link does not match a page on abdullahhussien.me. Head back to the home page or jump
        straight to the work index.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href="/"
          className="tap-target inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-bg transition-colors hover:bg-accent-soft"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </a>
        <a
          href="/#work"
          className="tap-target inline-flex h-11 items-center rounded-full border border-[var(--line-strong)] px-5 text-sm text-fg transition-colors hover:border-fg"
        >
          Browse work
        </a>
      </div>
    </section>
  );
}
