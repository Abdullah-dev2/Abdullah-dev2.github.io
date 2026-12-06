import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BootPreloader } from '../src/components/chrome/BootPreloader';
import { CaseStudyDrawer } from '../src/components/chrome/CaseStudyDrawer';
import { ChapterRail } from '../src/components/chrome/ChapterRail';
import { CommandPalette } from '../src/components/chrome/CommandPalette';
import { CustomCursor } from '../src/components/chrome/CustomCursor';
import { Navbar } from '../src/components/chrome/Navbar';
import { ErrorBoundary } from '../src/components/ui/ErrorBoundary';
import { MagneticButton } from '../src/components/ui/MagneticButton';
import { ScrambleText } from '../src/components/ui/ScrambleText';
import { SpotlightCard } from '../src/components/ui/SpotlightCard';
import { CHAPTERS, FEATURED_SYSTEMS, PROFILE } from '../src/data/portfolio';

function setMatchMedia(overrides: Record<string, boolean> = {}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: overrides[query] ?? false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('Interactive chrome components', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('filters commands and triggers system inspection in CommandPalette', async () => {
    const user = userEvent.setup();
    const onInspect = vi.fn();
    const onClose = vi.fn();
    render(
      <CommandPalette
        isOpen={true}
        onClose={onClose}
        onNavigate={vi.fn()}
        onInspectSystem={onInspect}
        onCopyEmail={vi.fn()}
        soundEnabled={false}
        onToggleSound={vi.fn()}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const input = screen.getByPlaceholderText(/jump to a system/i);
    await user.type(input, 'Council');
    await user.click(screen.getByText(/Multi-Model & Persona LLM Council/i));

    expect(onInspect).toHaveBeenCalledWith(FEATURED_SYSTEMS[1]);
    expect(onClose).toHaveBeenCalled();
  });

  it('supports keyboard navigation, chapter jump, email copy, sound toggle, and Escape in CommandPalette', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onCopyEmail = vi.fn();
    const onToggleSound = vi.fn();
    const onClose = vi.fn();

    render(
      <CommandPalette
        isOpen={true}
        onClose={onClose}
        onNavigate={onNavigate}
        onInspectSystem={vi.fn()}
        onCopyEmail={onCopyEmail}
        soundEnabled={false}
        onToggleSound={onToggleSound}
      />
    );

    const input = screen.getByPlaceholderText(/jump to a system/i);
    await user.type(input, 'Copy Email');
    await user.keyboard('{Enter}');
    expect(onCopyEmail).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.clear(input);
    await user.type(input, 'Toggle Sound');
    await user.keyboard('{Enter}');
    expect(onToggleSound).toHaveBeenCalledTimes(1);

    await user.clear(input);
    await user.type(input, 'SYSTEMS');
    await user.keyboard('{ArrowDown}{ArrowUp}{Enter}');
    expect(onNavigate).toHaveBeenCalledWith('systems');

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('renders architecture dossier details in CaseStudyDrawer and closes on Escape or backdrop click', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const sys = FEATURED_SYSTEMS[0];
    render(<CaseStudyDrawer system={sys} onClose={onClose} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText(sys.title)).toBeInTheDocument();
    expect(screen.getByText('Private Production System')).toBeInTheDocument();
    expect(screen.getByText(sys.dossier.problem)).toBeInTheDocument();
    expect(screen.getByText(sys.dossier.architecture)).toBeInTheDocument();
    expect(screen.getByText(sys.dossier.decisions[0])).toBeInTheDocument();
    expect(screen.getByText(sys.dossier.outcomes[0])).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('case-study-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('renders nothing when CommandPalette is closed or CaseStudyDrawer system is null', () => {
    const { container } = render(
      <>
        <CommandPalette
          isOpen={false}
          onClose={vi.fn()}
          onNavigate={vi.fn()}
          onInspectSystem={vi.fn()}
          onCopyEmail={vi.fn()}
          soundEnabled={false}
          onToggleSound={vi.fn()}
        />
        <CaseStudyDrawer system={null} onClose={vi.fn()} />
      </>
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('preserves typed search query across parent re-renders with fresh onClose callbacks and traps Tab focus', async () => {
    const user = userEvent.setup();
    const firstOnClose = vi.fn();
    const secondOnClose = vi.fn();

    const { rerender } = render(
      <>
        <button type="button">Outside Control</button>
        <CommandPalette
          isOpen={true}
          onClose={firstOnClose}
          onNavigate={vi.fn()}
          onInspectSystem={vi.fn()}
          onCopyEmail={vi.fn()}
          soundEnabled={false}
          onToggleSound={vi.fn()}
        />
      </>
    );

    const input = screen.getByPlaceholderText(/jump to a system/i);
    await user.type(input, 'Council');
    expect(input).toHaveValue('Council');

    rerender(
      <>
        <button type="button">Outside Control</button>
        <CommandPalette
          isOpen={true}
          onClose={secondOnClose}
          onNavigate={vi.fn()}
          onInspectSystem={vi.fn()}
          onCopyEmail={vi.fn()}
          soundEnabled={false}
          onToggleSound={vi.fn()}
        />
      </>
    );

    expect(screen.getByPlaceholderText(/jump to a system/i)).toHaveValue('Council');

    await user.tab({ shift: true });
    expect(screen.getByRole('dialog')).toContainElement(
      document.activeElement as HTMLElement | null
    );

    await user.keyboard('{Escape}');
    expect(firstOnClose).not.toHaveBeenCalled();
    expect(secondOnClose).toHaveBeenCalledTimes(1);
  });

  it('renders fallback UI when ErrorBoundary catches a child crash', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenCanvas(): null {
      throw new Error('WebGL boom');
    }
    render(
      <ErrorBoundary fallback={<div>Fallback Surface</div>}>
        <BrokenCanvas />
      </ErrorBoundary>
    );
    expect(screen.getByText('Fallback Surface')).toBeInTheDocument();
    spy.mockRestore();
  });
});

describe('Tactile UI primitives', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('renders MagneticButton as stationary outer control with magnetic inner span and anchor mode', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(
      <MagneticButton onClick={onClick} cursorLabel="INSPECT" variant="primary">
        Inspect System
      </MagneticButton>
    );

    const btn = screen.getByRole('button', { name: /Inspect System/i });
    expect(btn).toHaveAttribute('data-cursor', 'INSPECT');
    expect(btn.querySelector('.magnetic-inner')).toBeInTheDocument();
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <MagneticButton as="a" href={PROFILE.resumePath} download variant="secondary">
        Resume
      </MagneticButton>
    );

    const link = screen.getByRole('link', { name: /Resume/i });
    expect(link).toHaveAttribute('href', '/resume.pdf');
    expect(link).toHaveAttribute('download');
    expect(link.querySelector('.magnetic-inner')).toBeInTheDocument();
  });

  it('updates SpotlightCard --spot-x and --spot-y custom properties on pointer move', () => {
    render(
      <SpotlightCard data-testid="spot-card">
        <p>Card body</p>
      </SpotlightCard>
    );

    const card = screen.getByTestId('spot-card');
    expect(card).toHaveClass('spotlight-surface');

    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
      width: 300,
      height: 200,
      right: 400,
      bottom: 250,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    });

    fireEvent.mouseMove(card, { clientX: 220, clientY: 130 });
    expect(card.style.getPropertyValue('--spot-x')).toBe('120px');
    expect(card.style.getPropertyValue('--spot-y')).toBe('80px');
  });

  it('renders ScrambleText cleanly and resolves text immediately under reduced motion', () => {
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const { unmount } = render(<ScrambleText text="01 // GATEWAY" />);
    expect(screen.getByText('01 // GATEWAY')).toBeInTheDocument();
    unmount();
  });
});

describe('Navigation, ChapterRail, BootPreloader, and CustomCursor', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('renders Navbar banner with chapter navigation, palette trigger, sound toggle, and resume download', async () => {
    const user = userEvent.setup();
    const onOpenPalette = vi.fn();
    const onToggleSound = vi.fn();
    const onNavigate = vi.fn();

    render(
      <Navbar
        onOpenPalette={onOpenPalette}
        soundEnabled={true}
        onToggleSound={onToggleSound}
        onNavigate={onNavigate}
        activeChapter="systems"
      />
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    const homeButton = screen.getByRole('button', { name: new RegExp(PROFILE.name, 'i') });
    expect(homeButton).not.toHaveClass('focus-visible:outline-none');
    expect(screen.getByText(PROFILE.availability)).toHaveClass('sr-only', 'xl:not-sr-only');
    expect(screen.getByRole('button', { name: 'Systems' })).toHaveAttribute(
      'aria-current',
      'location'
    );

    await user.click(screen.getByRole('button', { name: 'Lab' }));
    expect(onNavigate).toHaveBeenCalledWith('lab');

    await user.click(screen.getByRole('button', { name: /command palette/i }));
    expect(onOpenPalette).toHaveBeenCalledTimes(1);

    const soundBtn = screen.getByRole('button', { name: /sound/i });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
    await user.click(soundBtn);
    expect(onToggleSound).toHaveBeenCalledTimes(1);

    const resumeLink = screen.getByRole('link', { name: /Resume/i });
    expect(resumeLink).toHaveAttribute('href', '/resume.pdf');
    expect(resumeLink).toHaveAttribute('download');
  });

  it('renders ChapterRail with all 5 chapters, active aria-current, and click jump', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(<ChapterRail activeChapter="lab" progress={0.45} onSelectChapter={onSelect} />);

    for (const ch of CHAPTERS) {
      expect(screen.getByRole('button', { name: new RegExp(ch.label, 'i') })).toBeInTheDocument();
    }

    const labBtn = screen.getByRole('button', { name: /LAB/i });
    expect(labBtn).toHaveAttribute('aria-current', 'location');

    await user.click(screen.getByRole('button', { name: /TRACK/i }));
    expect(onSelect).toHaveBeenCalledWith('track');
  });

  it('bypasses BootPreloader immediately when sessionStorage ah_boot_seen is set or reduced motion is preferred', async () => {
    window.sessionStorage.setItem('ah_boot_seen', '1');
    const onCompleteCached = vi.fn();
    const { unmount } = render(<BootPreloader onComplete={onCompleteCached} />);

    await waitFor(() => {
      expect(onCompleteCached).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByTestId('boot-preloader')).not.toBeInTheDocument();
    unmount();

    window.sessionStorage.clear();
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const onCompleteReduced = vi.fn();
    render(<BootPreloader onComplete={onCompleteReduced} />);

    await waitFor(() => {
      expect(onCompleteReduced).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByTestId('boot-preloader')).not.toBeInTheDocument();
  });

  it('runs BootPreloader sequence on first visit and persists ah_boot_seen', async () => {
    const onComplete = vi.fn();
    render(<BootPreloader onComplete={onComplete} />);

    const preloader = screen.getByTestId('boot-preloader');
    expect(preloader).toBeInTheDocument();
    expect(preloader).toHaveClass('z-[60]');
    await waitFor(
      () => {
        expect(onComplete).toHaveBeenCalledTimes(1);
      },
      { timeout: 3000 }
    );
    expect(window.sessionStorage.getItem('ah_boot_seen')).toBe('1');
  });

  it('mounts CustomCursor only when pointer is fine and reduced motion is off, morphing on [data-cursor]', () => {
    setMatchMedia({
      '(pointer: fine)': false,
      '(prefers-reduced-motion: reduce)': false,
    });
    const { rerender } = render(<CustomCursor />);
    expect(screen.queryByTestId('custom-cursor')).not.toBeInTheDocument();

    setMatchMedia({
      '(pointer: fine)': true,
      '(prefers-reduced-motion: reduce)': false,
    });
    rerender(
      <div key="fine-host">
        <button type="button" data-cursor="EXPLORE">
          Explore
        </button>
        <CustomCursor />
      </div>
    );
    expect(screen.getByTestId('custom-cursor')).toBeInTheDocument();
    const dot = screen.getByTestId('custom-cursor-dot');
    expect(dot).not.toHaveClass('transition-transform');
    expect(dot).toHaveClass('transition-[background-color]');
    expect(dot).not.toHaveClass('transition-[opacity,background-color]');

    fireEvent.mouseMove(screen.getByRole('button', { name: 'Explore' }), {
      clientX: 120,
      clientY: 200,
    });
    expect(screen.getByText('EXPLORE')).toBeInTheDocument();
  });
});
