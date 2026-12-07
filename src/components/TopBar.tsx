import { ArrowUpRight, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { useScrolledPast, useScrolledPastElement } from '../lib/hooks';

export interface TopBarProps {
  isHome: boolean;
}

const NAV_ITEMS = [
  { label: 'Work', hash: '#work' },
  { label: 'About', hash: '#about' },
  { label: 'Contact', hash: '#contact' },
];

export function TopBar({ isHome }: TopBarProps) {
  const scrolled = useScrolledPast(16);
  // On the home page the giant name is right below; the bar shows the
  // monogram until the first screen has scrolled away.
  const pastHero = useScrolledPastElement('top', isHome);
  const fullName = !isHome || pastHero;

  const hrefFor = (hash: string) => (isHome ? hash : `/${hash}`);

  const closeMenu = () => {
    const el = document.getElementById('site-menu') as (HTMLElement & { hidePopover?: () => void }) | null;
    try {
      el?.hidePopover?.();
    } catch {
      // Popover already closed or unsupported in jsdom
    }
  };

  return (
    <header
      role="banner"
      className={[
        'sticky top-0 z-50 border-b transition-[background-color,border-color] duration-200',
        scrolled
          ? 'border-[var(--line)] bg-bg/92 backdrop-blur-md'
          : 'border-[var(--line)]/60 bg-bg/85 backdrop-blur-sm',
      ].join(' ')}
    >
      <div className="mx-auto flex h-14 max-w-[1240px] items-center justify-between gap-3 px-4 sm:h-16 sm:gap-4 sm:px-8">
        <a
          href={isHome ? '#top' : '/'}
          className="tap-target inline-flex min-w-0 items-center font-display text-[22px] leading-none tracking-[-0.01em] text-fg transition-colors hover:text-accent"
        >
          <span aria-hidden="true" className={['font-extrabold tracking-[-0.04em]', fullName ? 'sm:hidden' : ''].join(' ')}>
            AH
          </span>
          <span className={fullName ? 'sr-only sm:not-sr-only' : 'sr-only'}>{PROFILE.name}</span>
        </a>

        {/* Desktop navigation (>= 768px) */}
        <div className="hidden items-center gap-1 md:flex">
          <nav aria-label="Primary" className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={hrefFor(item.hash)}
                className="inline-flex h-10 items-center rounded-full px-3.5 text-sm text-fg-2 transition-colors hover:text-fg"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href={PROFILE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 inline-flex h-10 items-center gap-1.5 rounded-full bg-fg px-4 text-sm font-medium text-bg transition-colors hover:bg-white"
          >
            Résumé
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Mobile actions (< 768px): Résumé + native popover Menu */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 md:hidden">
          <a
            href={PROFILE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full bg-fg px-3.5 text-sm font-medium text-bg transition-colors hover:bg-white sm:h-11 sm:px-4"
          >
            Résumé
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            popoverTarget="site-menu"
            aria-label="Menu"
            className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3 text-sm text-fg transition-colors hover:border-fg sm:h-11 sm:px-3.5"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Native mobile menu popover anchored cleanly below the top bar */}
      <div
        id="site-menu"
        popover="auto"
        className="m-0 mx-auto mt-[calc(3.5rem+0.625rem)] w-[min(calc(100vw-2rem),22rem)] rounded-2xl border border-[var(--line-strong)] bg-raise p-4 shadow-2xl sm:mt-[calc(4rem+0.75rem)] sm:p-5 md:hidden"
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">Navigation</span>
          <button
            type="button"
            popoverTarget="site-menu"
            popoverTargetAction="hide"
            aria-label="Close menu"
            className="tap-target inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-fg-2 hover:text-fg"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Mobile" className="mt-2.5 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={hrefFor(item.hash)}
              onClick={closeMenu}
              className="tap-target flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-fg transition-colors hover:bg-raise-2"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3 text-xs text-fg-2">
          <a
            href={`mailto:${PROFILE.email}`}
            onClick={closeMenu}
            className="inline-flex min-h-9 items-center rounded-full border border-[var(--line)] px-3 text-fg transition-colors hover:border-[var(--line-strong)]"
          >
            Email
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[var(--line)] px-3 text-fg transition-colors hover:border-[var(--line-strong)]"
          >
            LinkedIn
            <ArrowUpRight className="h-3 w-3 text-fg-3" aria-hidden="true" />
          </a>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[var(--line)] px-3 text-fg transition-colors hover:border-[var(--line-strong)]"
          >
            GitHub
            <ArrowUpRight className="h-3 w-3 text-fg-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
