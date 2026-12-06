import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Copy, Menu, X } from 'lucide-react';
import { NAV_ITEMS, PROFILE, type SectionId } from '../../data/portfolio';
import { trapFocusOnTab } from './modalFocus';

export interface NavbarProps {
  activeSection: SectionId;
  onCopyEmail: () => void;
  emailCopied: boolean;
}

export function Navbar({ activeSection, onCopyEmail, emailCopied }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const closedByNavRef = useRef(false);

  const isScrolled = activeSection !== 'top';

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const schedule = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    closedByNavRef.current = false;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      firstLinkRef.current?.focus?.({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }
      // Trap on headerRef so keyboard users can always Tab to Close menu (X) as well as links
      if (event.key === 'Tab' && headerRef.current) {
        trapFocusOnTab(event, headerRef.current);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (!closedByNavRef.current) {
        menuBtnRef.current?.focus?.({ preventScroll: true });
      }
    };
  }, [mobileOpen]);

  return (
    <header
      ref={headerRef}
      role="banner"
      className="fixed inset-x-0 top-0 z-40 border-b border-[var(--rule)] bg-paper/90 backdrop-blur-md"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-navy will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={() => {
            closedByNavRef.current = true;
            setMobileOpen(false);
          }}
          className="whitespace-nowrap text-[15px] font-bold tracking-[-0.02em] text-ink transition-colors hover:text-navy sm:text-base"
        >
          {PROFILE.name}
        </a>

        <div className="flex items-center gap-1 sm:gap-2">
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={[
                    'rounded-md px-3 py-1.5 text-sm transition-colors',
                    isActive
                      ? 'font-semibold text-navy underline decoration-navy/50 underline-offset-[6px]'
                      : 'font-medium text-ink-secondary hover:text-ink',
                  ].join(' ')}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Subtle outline while Hero's solid CTA is visible; elevates to solid navy after scrolling */}
          <a
            href={PROFILE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className={[
              'ml-1 inline-flex min-h-9 items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors active:scale-[0.98] sm:ml-2 sm:px-3.5 sm:text-sm',
              isScrolled
                ? 'bg-navy text-white hover:bg-navy-hover'
                : 'border border-[var(--rule-strong)] bg-surface/90 text-ink hover:border-navy/50 hover:text-navy',
            ].join(' ')}
          >
            <span>Resume PDF</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
          </a>

          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-ink transition-colors hover:bg-surface-subtle md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-x-0 bottom-0 top-14 z-30 bg-ink/25 backdrop-blur-[2px] md:hidden"
          />
          <nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            className="relative z-40 border-t border-[var(--rule)] bg-surface px-4 pb-5 pt-3 shadow-lg md:hidden"
          >
            <ul className="divide-y divide-[var(--rule)]">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      ref={idx === 0 ? firstLinkRef : undefined}
                      href={`#${item.id}`}
                      onClick={() => {
                        closedByNavRef.current = true;
                        setMobileOpen(false);
                      }}
                      aria-current={isActive ? 'location' : undefined}
                      className={[
                        'block py-3 text-base transition-colors',
                        isActive ? 'font-semibold text-navy' : 'font-medium text-ink',
                      ].join(' ')}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  onCopyEmail();
                  setMobileOpen(false);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[var(--rule-strong)] bg-surface px-3 py-2.5 text-sm font-medium text-ink hover:border-navy/50 hover:text-navy"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>{emailCopied ? 'Email copied' : 'Copy email'}</span>
              </button>
            </div>
          </nav>
        </>
      ) : null}
    </header>
  );
}
