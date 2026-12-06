import { useEffect, useRef } from 'react';
import { CHAPTERS, type ChapterId } from '../../data/portfolio';
import { soundEngine } from '../../lib/audio';

export interface ChapterRailProps {
  activeChapter: ChapterId;
  progress?: number;
  onSelectChapter: (chapter: ChapterId) => void;
}

/**
 * Right-edge desktop telemetry progress rail with accessible chapter jump controls.
 * When `progress` is omitted, updates the progress spine transform directly via rAF + ref
 * so page scrolling triggers zero React re-renders.
 */
export function ChapterRail({
  activeChapter,
  progress,
  onSelectChapter,
}: ChapterRailProps) {
  const barRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const isControlled = progress !== undefined;
  const clampedProgress = isControlled
    ? Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0))
    : 0;

  useEffect(() => {
    if (isControlled || typeof window === 'undefined') {
      return;
    }

    const syncBar = () => {
      rafRef.current = null;
      const docEl = document.documentElement;
      const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
      const ratio =
        maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleY(${ratio})`;
      }
    };

    const scheduleSync = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(syncBar);
    };

    syncBar();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isControlled]);

  return (
    <aside
      aria-label="Scroll progress"
      className="pointer-events-none fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 lg:flex items-center"
    >
      <nav
        aria-label="Page chapters"
        className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[#0E1014]/78 px-3 py-3 backdrop-blur-sm"
      >
        <div className="flex flex-col items-end gap-1.5">
          {CHAPTERS.map((chapter) => {
            const isActive = activeChapter === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                aria-current={isActive ? 'location' : undefined}
                aria-label={`Jump to ${chapter.code} ${chapter.label}`}
                onClick={() => {
                  soundEngine.playTick();
                  onSelectChapter(chapter.id);
                }}
                className={[
                  'group flex items-center gap-2 rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums transition-colors',
                  isActive ? 'text-bone' : 'text-slate hover:text-bone',
                ].join(' ')}
              >
                <span className={isActive ? 'text-signal' : 'text-slate/80'}>
                  {chapter.code}
                </span>
                <span className="tracking-wider">{chapter.label}</span>
                <span
                  aria-hidden="true"
                  className={[
                    'h-[2px] rounded-full transition-all duration-200',
                    isActive
                      ? 'w-3.5 bg-signal'
                      : 'w-1.5 bg-slate/40 group-hover:w-2.5 group-hover:bg-bone/60',
                  ].join(' ')}
                />
              </button>
            );
          })}
        </div>

        <div
          aria-hidden="true"
          className="relative h-28 w-[2px] overflow-hidden rounded-full bg-bone/12"
        >
          <div
            ref={barRef}
            className="h-full w-full origin-top rounded-full bg-signal will-change-transform"
            style={isControlled ? { transform: `scaleY(${clampedProgress})` } : undefined}
          />
        </div>
      </nav>
    </aside>
  );
}
