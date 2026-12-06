import { ArrowDownToLine, Check } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useScrolledPast, type CopyState } from '../lib/hooks';

export interface TopBarProps {
  copyState: CopyState;
  onCopyEmail: () => void;
}

export function TopBar({ copyState, onCopyEmail }: TopBarProps) {
  const scrolled = useScrolledPast(24);

  return (
    <header
      role="banner"
      className={[
        'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300',
        scrolled ? 'border-[var(--line)] bg-bg/88 backdrop-blur-md' : 'border-transparent bg-transparent',
      ].join(' ')}
    >
      <div className="mx-auto flex h-14 max-w-[1240px] items-center justify-between gap-4 px-5 sm:h-16 sm:px-8">
        <a
          href="#top"
          className="group flex min-w-0 items-baseline gap-3"
          aria-label={`${PROFILE.name}, back to top`}
        >
          <span className="font-serif text-[22px] leading-none tracking-[-0.01em] text-fg">
            {PROFILE.name}
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-fg-3 md:inline">
            {PROFILE.role} · Cairo
          </span>
        </a>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <a
            href="#summary"
            className="inline-flex h-9 items-center rounded-full px-3 text-sm text-fg-2 transition-colors hover:text-fg"
          >
            <span className="sm:hidden">In 60s</span>
            <span className="hidden sm:inline">60-second version</span>
          </a>
          <button
            type="button"
            onClick={onCopyEmail}
            className="hidden h-9 items-center gap-2 rounded-full px-3.5 text-sm text-fg-2 transition-colors hover:text-fg sm:inline-flex"
          >
            {copyState === 'copied' ? (
              <>
                <Check className="h-3.5 w-3.5 text-live" aria-hidden="true" />
                Email copied
              </>
            ) : (
              'Copy email'
            )}
          </button>
          <a
            href={PROFILE.resumePath}
            download={PROFILE.resumeFileName}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-fg px-4 text-sm font-medium text-bg transition-colors hover:bg-white"
          >
            Résumé
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
