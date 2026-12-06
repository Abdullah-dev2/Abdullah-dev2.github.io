import { useEffect, useRef, useState } from 'react';
import { Copy, Download, Menu, Search, X } from 'lucide-react';
import { NAV_ITEMS, PROFILE, type SectionId } from '../../data/portfolio';
import { trapFocusOnTab } from './modalFocus';

export interface NavbarProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  onOpenPalette: () => void;
  onCopyEmail: () => void;
}

export function Navbar({
  activeSection,
  onNavigate,
  onOpenPalette,
  onCopyEmail,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  // Drive top 2px scroll hairline strictly via DOM transform (zero React re-renders on scroll)
  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }
      if (event.key === 'Tab' && drawerRef.current) {
        trapFocusOnTab(event, drawerRef.current);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      menuBtnRef.current?.focus?.();
    };
  }, [mobileOpen]);

  const handleSelectSection = (id: SectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      role="banner"
      className="fixed inset-x-0 top-0 z-40 border-b border-[var(--border-hairline)] bg-paper/82 backdrop-blur-md"
    >
      {/* Ultra-subtle scroll progress hairline replacing bulky right-edge gutter rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] overflow-hidden bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-cobalt will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleSelectSection('hero')}
          aria-label={`${PROFILE.name} — back to top`}
          className="inline-flex min-w-0 items-center gap-2.5 rounded-lg py-1 text-left transition-opacity hover:opacity-80"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cobalt font-display text-sm font-extrabold text-white"
          >
            {PROFILE.monogram}
          </span>
          <span className="whitespace-nowrap font-display text-[15px] font-bold tracking-tight text-ink sm:text-base">
            {PROFILE.name}
          </span>
        </button>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={[
                  'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-cobalt-soft text-cobalt font-semibold'
                    : 'text-ink-secondary hover:bg-tint hover:text-ink',
                ].join(' ')}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open quick navigation (Command K)"
            className="hidden items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white/85 px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:text-ink md:inline-flex"
          >
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <kbd className="hidden font-mono text-xs text-ink-muted lg:inline">⌘K</kbd>
          </button>

          <a
            href={PROFILE.resumePath}
            download="Abdullah-Hussien-CV.pdf"
            className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-cobalt-bright"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Resume</span>
          </a>

          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white/85 text-ink transition-colors hover:border-[var(--border-strong)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Accessible mobile section drawer with click-outside backdrop */}
      {mobileOpen ? (
        <>
          <div
            aria-hidden="true"
            onMouseDown={() => setMobileOpen(false)}
            className="fixed inset-x-0 bottom-0 top-16 z-30 bg-ink/25 backdrop-blur-[2px] md:hidden"
          />
          <nav
            ref={drawerRef}
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            className="relative z-40 border-t border-[var(--border-hairline)] bg-white/95 px-4 pb-5 pt-3 shadow-lg backdrop-blur-lg md:hidden"
          >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={[
                      'flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-base font-medium transition-colors',
                      isActive
                        ? 'bg-cobalt-soft text-cobalt font-semibold'
                        : 'text-ink hover:bg-tint',
                    ].join(' ')}
                  >
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onCopyEmail();
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 text-sm font-medium text-ink"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy email</span>
            </button>
            <a
              href={PROFILE.resumePath}
              download="Abdullah-Hussien-CV.pdf"
              onClick={() => setMobileOpen(false)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-cobalt px-4 py-2 text-sm font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download resume</span>
            </a>
          </div>
          </nav>
        </>
      ) : null}
    </header>
  );
}
