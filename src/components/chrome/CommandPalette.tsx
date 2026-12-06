import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  ArrowDownToLine,
  ArrowUpRight,
  Compass,
  Copy,
  Cpu,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  CHAPTERS,
  FEATURED_SYSTEMS,
  LAB_PROJECTS,
  PROFILE,
  type ChapterId,
  type FeaturedSystem,
} from '../../data/portfolio';
import { soundEngine } from '../../lib/audio';
import { prefersReducedMotion, registerMotionPlugins } from '../../lib/motion';
import { trapFocusOnTab } from './modalFocus';

registerMotionPlugins();

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (chapter: ChapterId) => void;
  onInspectSystem: (system: FeaturedSystem) => void;
  onCopyEmail: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

type CommandGroup = 'Systems' | 'Chapters' | 'Links & Actions';

interface CommandEntry {
  id: string;
  group: CommandGroup;
  title: string;
  subtitle: string;
  badge: string;
  keywords: string;
  icon: 'system' | 'chapter' | 'external' | 'copy' | 'download' | 'sound';
  run: () => void;
}

function scoreFuzzyMatch(query: string, entry: CommandEntry): number {
  const q = query.trim().toLowerCase();
  if (!q) return 100;

  const title = entry.title.toLowerCase();
  const subtitle = entry.subtitle.toLowerCase();
  const haystack = `${title} ${subtitle} ${entry.keywords.toLowerCase()}`;

  if (title.startsWith(q)) return 400;
  if (title.includes(q)) return 300;
  if (haystack.includes(q)) return 200;

  // Ordered subsequence fuzzy match
  let qi = 0;
  for (let i = 0; i < haystack.length && qi < q.length; i += 1) {
    if (haystack[i] === q[qi]) {
      qi += 1;
    }
  }
  return qi === q.length ? 100 : 0;
}

function triggerResumeDownload(): void {
  const anchor = document.createElement('a');
  anchor.href = PROFILE.resumePath;
  anchor.download = 'Abdullah_Hussien_Resume.pdf';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

function openExternalUrl(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Global keyboard-first command launcher (`⌘K` / `Ctrl+K`) with fuzzy filtering
 * across all 4 Featured Systems, 5 Chapters, public live links, and utility actions.
 */
export function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onInspectSystem,
  onCopyEmail,
  soundEnabled,
  onToggleSound,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const commands = useMemo<CommandEntry[]>(() => {
    const anibotLiveUrl =
      LAB_PROJECTS.find((p) => p.id === 'anibot')?.liveUrl ??
      'https://huggingface.co/spaces/Orsted0/Anime-recommender';

    const systemCommands: CommandEntry[] = FEATURED_SYSTEMS.map((sys) => ({
      id: `sys-${sys.id}`,
      group: 'Systems',
      title: sys.title,
      subtitle: sys.subtitle,
      badge: `${sys.index} · Dossier`,
      keywords: `${sys.organization} ${sys.stack.join(' ')} ${sys.badge}`,
      icon: 'system',
      run: () => {
        soundEngine.playTick();
        onInspectSystem(sys);
        onCloseRef.current();
      },
    }));

    const chapterCommands: CommandEntry[] = CHAPTERS.map((ch) => ({
      id: `ch-${ch.id}`,
      group: 'Chapters',
      title: `${ch.code} ${ch.label}`,
      subtitle: `Jump to ${ch.label.toLowerCase()} section`,
      badge: 'Chapter',
      keywords: `section navigate jump ${ch.id}`,
      icon: 'chapter',
      run: () => {
        soundEngine.playTick();
        onNavigate(ch.id);
        onCloseRef.current();
      },
    }));

    const utilityCommands: CommandEntry[] = [
      {
        id: 'link-anibot-hf',
        group: 'Links & Actions',
        title: 'AniBot — Hugging Face Live Space',
        subtitle: 'Open live LangGraph anime recommender demo',
        badge: 'Live Space',
        keywords: 'anibot huggingface hf space live demo open source',
        icon: 'external',
        run: () => {
          soundEngine.playTick();
          openExternalUrl(anibotLiveUrl);
          onCloseRef.current();
        },
      },
      {
        id: 'link-github',
        group: 'Links & Actions',
        title: 'GitHub — Abdullah-dev2',
        subtitle: PROFILE.githubUrl,
        badge: 'External',
        keywords: 'github open source repositories profile',
        icon: 'external',
        run: () => {
          soundEngine.playTick();
          openExternalUrl(PROFILE.githubUrl);
          onCloseRef.current();
        },
      },
      {
        id: 'link-linkedin',
        group: 'Links & Actions',
        title: 'LinkedIn — Abdullah Hussien',
        subtitle: 'Connect on LinkedIn',
        badge: 'External',
        keywords: 'linkedin profile network career',
        icon: 'external',
        run: () => {
          soundEngine.playTick();
          openExternalUrl(PROFILE.linkedinUrl);
          onCloseRef.current();
        },
      },
      {
        id: 'action-copy-email',
        group: 'Links & Actions',
        title: 'Copy Email',
        subtitle: PROFILE.email,
        badge: 'Clipboard',
        keywords: 'copy email mail address contact',
        icon: 'copy',
        run: () => {
          soundEngine.playConfirm();
          onCopyEmail();
          onCloseRef.current();
        },
      },
      {
        id: 'action-download-resume',
        group: 'Links & Actions',
        title: 'Download Resume',
        subtitle: 'PDF curriculum vitae (/resume.pdf)',
        badge: 'PDF',
        keywords: 'download resume cv pdf',
        icon: 'download',
        run: () => {
          soundEngine.playConfirm();
          triggerResumeDownload();
          onCloseRef.current();
        },
      },
      {
        id: 'action-toggle-sound',
        group: 'Links & Actions',
        title: 'Toggle Sound',
        subtitle: soundEnabled ? 'Currently enabled (mute)' : 'Currently muted (enable)',
        badge: soundEnabled ? 'On' : 'Off',
        keywords: 'toggle sound audio synth mute unmute',
        icon: 'sound',
        run: () => {
          onToggleSound();
          onCloseRef.current();
        },
      },
    ];

    return [...systemCommands, ...chapterCommands, ...utilityCommands];
  }, [onCopyEmail, onInspectSystem, onNavigate, onToggleSound, soundEnabled]);

  const filtered = useMemo(() => {
    if (!query.trim()) return commands;
    return commands
      .map((entry) => ({ entry, score: scoreFuzzyMatch(query, entry) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.entry);
  }, [commands, query]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setActiveIndex(0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);

    const handleGlobalKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        onCloseRef.current();
        return;
      }
      if (event.key === 'Tab') {
        event.stopImmediatePropagation();
        trapFocusOnTab(event, panelRef.current);
      }
    };

    window.addEventListener('keydown', handleGlobalKey, true);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleGlobalKey, true);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  useGSAP(
    () => {
      if (!isOpen || !panelRef.current || prefersReducedMotion()) return;
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 10, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'expo.out' }
      );
    },
    { scope: panelRef, dependencies: [isOpen] }
  );

  if (!isOpen) {
    return null;
  }

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = filtered[activeIndex];
      if (chosen) {
        chosen.run();
      }
    }
  };

  const renderIcon = (icon: CommandEntry['icon']) => {
    switch (icon) {
      case 'system':
        return <Cpu className="h-4 w-4 text-signal" aria-hidden="true" />;
      case 'chapter':
        return <Compass className="h-4 w-4 text-slate" aria-hidden="true" />;
      case 'external':
        return <ArrowUpRight className="h-4 w-4 text-slate" aria-hidden="true" />;
      case 'copy':
        return <Copy className="h-4 w-4 text-telemetry" aria-hidden="true" />;
      case 'download':
        return <ArrowDownToLine className="h-4 w-4 text-signal" aria-hidden="true" />;
      case 'sound':
        return soundEnabled ? (
          <Volume2 className="h-4 w-4 text-telemetry" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4 text-slate" aria-hidden="true" />
        );
    }
  };

  return (
    <div className="fixed inset-0 z-[55] flex items-start justify-center px-4 pt-16 sm:pt-24">
      <div
        data-testid="command-palette-backdrop"
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#07080A]/80 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-plate"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to a system, chapter, or action..."
            aria-label="Search commands"
            aria-activedescendant={
              filtered[activeIndex] ? `cmd-option-${filtered[activeIndex].id}` : undefined
            }
            className="w-full bg-transparent text-sm text-bone placeholder:text-slate focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] text-slate transition-colors hover:border-[var(--border-strong)] hover:text-bone"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div
          role="listbox"
          aria-label="Available commands"
          className="max-h-[60vh] overflow-y-auto p-2"
        >
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm text-bone">No matching commands found.</p>
              <p className="mt-1 text-xs text-slate">
                Try searching for Council, Adwat, Fit-Out, GoCare, AniBot, or Copy Email.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {filtered.map((entry, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={entry.id}
                    id={`cmd-option-${entry.id}`}
                    ref={(node) => {
                      itemRefs.current[idx] = node;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={entry.run}
                    className={[
                      'flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                      isSelected
                        ? 'border-[var(--border-active)] bg-steel text-bone'
                        : 'border-transparent text-slate hover:bg-steel/50 hover:text-bone',
                    ].join(' ')}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-void">
                        {renderIcon(entry.icon)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-bone">
                          {entry.title}
                        </p>
                        <p className="truncate text-xs text-slate">{entry.subtitle}</p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full border border-[var(--border-hairline)] bg-void px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-slate">
                      {entry.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-void/60 px-4 py-2 font-mono text-[11px] text-slate">
          <span>↑↓ Navigate · ↵ Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
