import { ArrowDownToLine, Command, Volume2, VolumeX } from 'lucide-react';
import { PROFILE, type ChapterId } from '../../data/portfolio';
import { soundEngine } from '../../lib/audio';
import { MagneticButton } from '../ui/MagneticButton';

export interface NavbarProps {
  onOpenPalette: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavigate: (chapter: ChapterId) => void;
  activeChapter?: ChapterId;
}

const NAV_CHAPTERS: Array<{ id: Exclude<ChapterId, 'hero'>; label: string }> = [
  { id: 'systems', label: 'Systems' },
  { id: 'lab', label: 'Lab' },
  { id: 'track', label: 'Track' },
  { id: 'contact', label: 'Contact' },
];

/**
 * Glassmorphic top floating header with foundry monogram, live telemetry indicator,
 * chapter jumps, command palette trigger, muted-by-default sound toggle, and resume link.
 */
export function Navbar({
  onOpenPalette,
  soundEnabled,
  onToggleSound,
  onNavigate,
  activeChapter,
}: NavbarProps) {
  return (
    <header
      role="banner"
      className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6"
    >
      <div className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[#0E1014]/82 px-3 py-2 backdrop-blur-md sm:gap-4 sm:px-5 sm:py-2.5">
        <button
          type="button"
          aria-label={`${PROFILE.name} — back to top`}
          onClick={() => {
            soundEngine.playTick();
            onNavigate('hero');
          }}
          data-cursor="TOP"
          className="group inline-flex min-w-0 items-center gap-2.5 rounded-lg text-left transition-colors"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="64" height="64" rx="14" fill="#07080A" />
            <rect
              x="2"
              y="2"
              width="60"
              height="60"
              rx="12"
              stroke="#F4F0E8"
              strokeOpacity="0.16"
              strokeWidth="2"
            />
            <path
              d="M16 46L27 18H31.5L42.5 46H37.2L34.4 38.6H24.1L21.3 46H16ZM25.7 34.2H32.8L29.25 24.4L25.7 34.2Z"
              fill="#F4F0E8"
            />
            <circle cx="47" cy="43" r="4" fill="#FF5C1A" />
          </svg>

          <span className="hidden truncate font-display text-sm font-bold tracking-tight text-bone sm:inline md:text-base">
            {PROFILE.name}
          </span>

          <span
            title={PROFILE.availability}
            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-steel/80 px-2 py-0.5 font-mono text-[10px] tracking-wider text-slate md:inline-flex"
          >
            <span
              aria-hidden="true"
              className="pulse-telemetry h-1.5 w-1.5 rounded-full bg-telemetry"
            />
            <span className="sr-only xl:not-sr-only text-bone">{PROFILE.availability}</span>
          </span>
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {NAV_CHAPTERS.map((item) => {
            const isActive = activeChapter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playTick();
                  onNavigate(item.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={[
                  'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-steel text-bone border border-[var(--border-strong)]'
                    : 'border border-transparent text-slate hover:text-bone hover:bg-steel/60',
                ].join(' ')}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTick();
              onOpenPalette();
            }}
            aria-label="Open command palette"
            data-cursor="PALETTE"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-steel/70 px-2.5 font-mono text-xs text-slate transition-colors hover:border-[var(--border-strong)] hover:text-bone sm:px-3"
          >
            <Command className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            <kbd className="font-mono text-xs tabular-nums">⌘K</kbd>
          </button>

          <button
            type="button"
            aria-pressed={soundEnabled}
            aria-label={
              soundEnabled
                ? 'Sound enabled — mute tactile audio'
                : 'Sound muted — enable tactile audio'
            }
            onClick={onToggleSound}
            data-cursor={soundEnabled ? 'MUTE' : 'AUDIO'}
            className={[
              'inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors sm:px-3',
              soundEnabled
                ? 'border-[var(--border-strong)] bg-steel text-bone'
                : 'border-[var(--border-hairline)] bg-transparent text-slate hover:border-[var(--border-strong)] hover:text-bone',
            ].join(' ')}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-telemetry" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="sr-only sm:not-sr-only">Sound</span>
          </button>

          <MagneticButton
            as="a"
            href={PROFILE.resumePath}
            download
            variant="primary"
            cursorLabel="RESUME"
            className="h-9 px-3 text-xs sm:px-4 sm:text-sm"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Resume</span>
          </MagneticButton>
        </div>
      </div>
    </header>
  );
}
