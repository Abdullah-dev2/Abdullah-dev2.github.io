import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Navbar } from '../src/components/chrome/Navbar';
import { ErrorBoundary } from '../src/components/ui/ErrorBoundary';

describe('Minimal navbar and error boundary', () => {
  it('renders direct section links without any command palette trigger', () => {
    render(
      <Navbar activeSection="experience" onCopyEmail={vi.fn()} emailCopied={false} />
    );

    expect(screen.getByRole('link', { name: 'Experience' })).toHaveAttribute(
      'aria-current',
      'location'
    );
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '#projects');
    expect(screen.getByRole('link', { name: 'Background' })).toHaveAttribute(
      'href',
      '#background'
    );
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '#contact');
    expect(screen.queryByText(/⌘K/i)).not.toBeInTheDocument();
  });

  it('opens mobile navigation menu and closes cleanly on Escape', async () => {
    const user = userEvent.setup();
    render(<Navbar activeSection="top" onCopyEmail={vi.fn()} emailCopied={false} />);

    const toggle = screen.getByRole('button', { name: /Open menu/i });
    await user.click(toggle);
    expect(screen.getByRole('navigation', { name: /Mobile navigation/i })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('navigation', { name: /Mobile navigation/i })
    ).not.toBeInTheDocument();
  });

  it('catches canvas rendering errors gracefully in ErrorBoundary', () => {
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
