import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Navbar } from '../src/components/chrome/Navbar';
import { CommandPalette } from '../src/components/chrome/CommandPalette';
import { ProjectDrawer } from '../src/components/chrome/ProjectDrawer';
import { Toast } from '../src/components/chrome/Toast';
import { ErrorBoundary } from '../src/components/ui/ErrorBoundary';
import { PROJECTS } from '../src/data/portfolio';

describe('Streamlined daylight chrome components', () => {
  it('opens and closes mobile navigation drawer and navigates cleanly', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <Navbar
        activeSection="hero"
        onNavigate={onNavigate}
        onOpenPalette={vi.fn()}
        onCopyEmail={vi.fn()}
      />
    );

    const toggle = screen.getByRole('button', { name: /Open navigation menu/i });
    await user.click(toggle);
    expect(screen.getByRole('navigation', { name: /Mobile navigation/i })).toBeInTheDocument();

    const mobileWorkBtn = screen
      .getAllByRole('button', { name: 'Work' })
      .find((btn) => btn.closest('#mobile-navigation-drawer'));
    expect(mobileWorkBtn).toBeDefined();
    await user.click(mobileWorkBtn!);
    expect(onNavigate).toHaveBeenCalledWith('work');
  });

  it('renders grouped sections in CommandPalette, preserves query on rerender, and inspects a project', async () => {
    const user = userEvent.setup();
    const onInspect = vi.fn();
    const onNavigate = vi.fn();
    const onClose = vi.fn();

    const { rerender } = render(
      <CommandPalette
        isOpen={true}
        onClose={onClose}
        onNavigate={onNavigate}
        onInspectProject={onInspect}
        onCopyEmail={vi.fn()}
        onSwirlInk={vi.fn()}
      />
    );

    expect(screen.getByText('Sections')).toBeInTheDocument();
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Jump to a project/i);
    await user.type(input, 'AniBot');

    // Re-render with a brand new onClose reference while open — typed query must stay intact
    rerender(
      <CommandPalette
        isOpen={true}
        onClose={vi.fn()}
        onNavigate={onNavigate}
        onInspectProject={onInspect}
        onCopyEmail={vi.fn()}
        onSwirlInk={vi.fn()}
      />
    );
    expect(input).toHaveValue('AniBot');

    await user.click(screen.getByText(/AniBot — Conversational Recommender/i));
    expect(onInspect).toHaveBeenCalledWith(PROJECTS.find((p) => p.id === 'anibot'));
    expect(onNavigate).toHaveBeenCalledWith('work');
  });

  it('renders project details in ProjectDrawer and closes on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<ProjectDrawer project={PROJECTS[0]} onClose={onClose} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(PROJECTS[0].title)).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders error and success states in Toast and catches crashes in ErrorBoundary', () => {
    const { rerender } = render(
      <Toast toast={{ id: 1, tone: 'success', text: 'Copied email' }} onDismiss={vi.fn()} />
    );
    expect(screen.getByRole('status')).toHaveTextContent('Copied email');

    rerender(
      <Toast toast={{ id: 2, tone: 'error', text: 'Copy blocked' }} onDismiss={vi.fn()} />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Copy blocked');

    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Boom(): null {
      throw new Error('crash');
    }
    render(
      <ErrorBoundary fallback={<div>Safe fallback</div>}>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByText('Safe fallback')).toBeInTheDocument();
    spy.mockRestore();
  });
});
