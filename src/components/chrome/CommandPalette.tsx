import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Copy,
  Download,
  FolderGit2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  NAV_ITEMS,
  PROFILE,
  PROJECTS,
  type PortfolioProject,
  type SectionId,
} from '../../data/portfolio';
import { trapFocusOnTab } from './modalFocus';

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (section: SectionId) => void;
  onInspectProject: (project: PortfolioProject) => void;
  onCopyEmail: () => void;
  onSwirlInk: () => void;
  onNotify?: (message: string) => void;
}

type CommandGroup = 'Sections' | 'Projects' | 'Actions';

interface PaletteItem {
  id: string;
  group: CommandGroup;
  label: string;
  hint: string;
  keywords: string;
  external?: boolean;
  onSelect: () => void;
}

const GROUP_ORDER: CommandGroup[] = ['Sections', 'Projects', 'Actions'];

export function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onInspectProject,
  onCopyEmail,
  onSwirlInk,
  onNotify,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const onCloseRef = useRef(onClose);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  onCloseRef.current = onClose;

  const items = useMemo<PaletteItem[]>(() => {
    const sections: PaletteItem[] = [
      {
        id: 'sec-hero',
        group: 'Sections',
        label: 'Top / Introduction',
        hint: 'Hero',
        keywords: 'top hero intro home about abdullah',
        onSelect: () => onNavigate('hero'),
      },
      ...NAV_ITEMS.map((item) => ({
        id: `sec-${item.id}`,
        group: 'Sections' as const,
        label: item.label,
        hint: `#${item.id}`,
        keywords: `${item.label.toLowerCase()} ${item.id}`,
        onSelect: () => onNavigate(item.id),
      })),
    ];

    const projects: PaletteItem[] = PROJECTS.map((project) => ({
      id: `proj-${project.id}`,
      group: 'Projects',
      label: project.title,
      hint: project.kind,
      keywords: `${project.title} ${project.subtitle} ${project.stack.join(' ')}`.toLowerCase(),
      onSelect: () => {
        onNavigate('work');
        onInspectProject(project);
      },
    }));

    const actions: PaletteItem[] = [
      {
        id: 'act-resume',
        group: 'Actions',
        label: 'Download resume (PDF)',
        hint: '2-page CV',
        keywords: 'resume cv pdf download hire',
        onSelect: () => {
          const link = document.createElement('a');
          link.href = PROFILE.resumePath;
          link.download = 'Abdullah-Hussien-CV.pdf';
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          link.remove();
          onNotify?.('Downloading resume PDF...');
        },
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        label: 'Copy email address',
        hint: PROFILE.email,
        keywords: 'email copy contact mail reach',
        onSelect: onCopyEmail,
      },
      {
        id: 'act-swirl',
        group: 'Actions',
        label: 'Swirl background ink',
        hint: 'Interactive canvas',
        keywords: 'fluid ink swirl ripple canvas play',
        onSelect: onSwirlInk,
      },
      {
        id: 'act-github',
        group: 'Actions',
        label: 'Open GitHub profile',
        hint: `@${PROFILE.githubHandle}`,
        keywords: 'github code repos open source',
        external: true,
        onSelect: () => window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'act-linkedin',
        group: 'Actions',
        label: 'Open LinkedIn profile',
        hint: 'Connect',
        keywords: 'linkedin profile network recruiter',
        external: true,
        onSelect: () => window.open(PROFILE.linkedinUrl, '_blank', 'noopener,noreferrer'),
      },
    ];

    return [...sections, ...projects, ...actions];
  }, [onCopyEmail, onInspectProject, onNavigate, onNotify, onSwirlInk]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [items, query]);

  const grouped = useMemo(() => {
    const result: { group: CommandGroup; entries: { item: PaletteItem; flatIndex: number }[] }[] = [];
    let flatIndex = 0;
    for (const group of GROUP_ORDER) {
      const matches = filtered.filter((item) => item.group === group);
      if (matches.length > 0) {
        result.push({
          group,
          entries: matches.map((item) => ({ item, flatIndex: flatIndex++ })),
        });
      }
    }
    return result;
  }, [filtered]);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setActiveIndex(0);
    const frameId = window.requestAnimationFrame(() => inputRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        onCloseRef.current();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        trapFocusOnTab(event, dialogRef.current);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown, true);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex((prev) => (filtered.length === 0 ? 0 : Math.min(prev, filtered.length - 1)));
  }, [filtered.length]);

  if (!isOpen) return null;

  const flatOrdered = grouped.flatMap((g) => g.entries.map((e) => e.item));

  const executeItem = (item: PaletteItem) => {
    onCloseRef.current();
    item.onSelect();
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatOrdered.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatOrdered.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatOrdered.length) % flatOrdered.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const picked = flatOrdered[activeIndex];
      if (picked) executeItem(picked);
    }
  };

  const renderIcon = (item: PaletteItem) => {
    if (item.group === 'Sections') return <Compass className="h-4 w-4 text-ink-muted" aria-hidden="true" />;
    if (item.group === 'Projects') return <FolderGit2 className="h-4 w-4 text-cobalt" aria-hidden="true" />;
    if (item.id === 'act-resume') return <Download className="h-4 w-4 text-cobalt" aria-hidden="true" />;
    if (item.id === 'act-copy-email') return <Copy className="h-4 w-4 text-ink-muted" aria-hidden="true" />;
    if (item.id === 'act-swirl') return <Sparkles className="h-4 w-4 text-cobalt" aria-hidden="true" />;
    return <ArrowUpRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />;
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-start justify-center bg-ink/30 px-4 pt-20 backdrop-blur-sm sm:pt-28"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Quick navigation"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-white shadow-[0_24px_64px_-16px_rgba(20,22,25,0.28)]"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to a project, section, or action..."
            aria-label="Search portfolio commands"
            aria-controls="command-palette-list"
            aria-activedescendant={
              flatOrdered[activeIndex] ? `cmd-opt-${flatOrdered[activeIndex].id}` : undefined
            }
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onCloseRef.current()}
            aria-label="Close quick navigation"
            className="-my-2 -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-tint hover:text-ink sm:my-0 sm:mr-0 sm:h-8 sm:w-8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          id="command-palette-list"
          role="listbox"
          aria-label="Available commands"
          className="max-h-80 overflow-y-auto p-2"
        >
          {grouped.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-muted">
              No matching results for &ldquo;{query}&rdquo;. Try &ldquo;SeaZera&rdquo;, &ldquo;Resume&rdquo;, or &ldquo;Email&rdquo;.
            </p>
          ) : (
            grouped.map(({ group, entries }) => (
              <div key={group} className="mb-2 last:mb-0">
                <p className="px-3 pb-1 pt-2 text-xs font-semibold text-ink-muted">
                  {group}
                </p>
                {entries.map(({ item, flatIndex }) => {
                  const selected = flatIndex === activeIndex;
                  return (
                    <button
                      key={item.id}
                      id={`cmd-opt-${item.id}`}
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onClick={() => executeItem(item)}
                      className={[
                        'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors',
                        selected
                          ? 'bg-cobalt-soft text-cobalt'
                          : 'text-ink hover:bg-tint',
                      ].join(' ')}
                    >
                      <span className="inline-flex min-w-0 items-center gap-2.5">
                        {renderIcon(item)}
                        <span className="truncate font-medium">{item.label}</span>
                      </span>
                      <span className="shrink-0 text-xs text-ink-muted">
                        {item.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-paper px-4 py-2.5 text-xs text-ink-muted">
          <span>Use arrows and Enter to navigate</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
