import { useEffect, useRef, type TouchEvent } from 'react';
import { getCaseStudy } from '../../data/caseStudies';
import { CaseSpecContent } from './CaseSpecContent';

export interface ProjectDrawerProps {
  slug: string | null;
  onClose: () => void;
  onSelectSlug: (slug: string) => void;
}

/**
 * Slide-over Bento Spec Drawer opened over the live 3D particle stage when
 * the visitor clicks "Show more details" on any project.
 */
export function ProjectDrawer({ slug, onClose, onSelectSlug }: ProjectDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const study = slug ? getCaseStudy(slug) : undefined;
  const open = Boolean(study);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof dialog.showModal !== 'function') return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (slug && scrollerRef.current) {
      scrollerRef.current.scrollTop = 0;
    }
  }, [slug]);

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    const scroller = scrollerRef.current;
    if (!scroller || scroller.scrollTop > 4) {
      swipeStartRef.current = null;
      return;
    }
    swipeStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (dy > 64 && dy > Math.abs(dx) * 1.4) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="spec-drawer-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="spec-drawer m-0 mt-auto w-full max-w-none rounded-t-3xl border border-b-0 border-[var(--line-strong)] bg-bg/95 p-0 text-fg shadow-2xl backdrop-blur-xl sm:my-0 sm:ml-auto sm:mr-0 sm:h-dvh sm:max-h-none sm:w-[min(56rem,92vw)] sm:rounded-l-3xl sm:rounded-tr-none sm:border-b sm:border-r-0"
    >
      <div
        ref={scrollerRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="max-h-[88dvh] overflow-y-auto overscroll-contain px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 sm:h-full sm:max-h-none sm:px-7 sm:pb-7 sm:pt-0"
      >
        <div aria-hidden="true" className="mx-auto mb-2 h-1 w-10 rounded-full bg-[var(--line-strong)] sm:hidden" />
        {study ? (
          <CaseSpecContent
            key={study.slug}
            study={study}
            variant="drawer"
            titleId="spec-drawer-title"
            onClose={onClose}
            onSelectSlug={onSelectSlug}
          />
        ) : null}
      </div>
    </dialog>
  );
}
