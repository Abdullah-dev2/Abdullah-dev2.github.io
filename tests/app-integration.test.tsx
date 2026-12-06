import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';

describe('Full portfolio v3 integration', () => {
  let getContextSpy: { mockRestore: () => void };

  beforeEach(() => {
    getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    getContextSpy.mockRestore();
  });

  it('renders semantic landmarks, HR-first section order, static field fallback, and copies email', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<App />);

    const banner = screen.getByRole('banner');
    const main = screen.getByRole('main');
    const footer = screen.getByRole('contentinfo');
    expect(banner).toBeInTheDocument();
    expect(main).toBeInTheDocument();
    expect(footer).toBeInTheDocument();
    expect(main).not.toContainElement(footer);

    // Experience appears before Selected projects for HR scanning
    const expHeading = screen.getByRole('heading', { name: /^Experience$/i });
    const projHeading = screen.getByRole('heading', { name: /^Selected projects$/i });
    expect(
      expHeading.compareDocumentPosition(projHeading) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    // No command palette exists
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Kinetic field falls back cleanly when Canvas 2D is unavailable
    expect(screen.getByTestId('kinetic-field-static')).toBeInTheDocument();

    const copyButtons = screen.getAllByRole('button', { name: /^Copy email$/i });
    await user.click(copyButtons[0]);
    expect(writeText).toHaveBeenCalledWith('abdullahhussien200377@gmail.com');
    expect(screen.getAllByText(/Email copied/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('status')).toHaveTextContent('abdullahhussien200377@gmail.com');
  });

  it('allows expanding multiple inline engineering notes simultaneously without closing siblings', async () => {
    const user = userEvent.setup();
    render(<App />);

    const noteButtons = screen.getAllByRole('button', { name: /Engineering notes/i });
    expect(noteButtons).toHaveLength(3);

    await user.click(noteButtons[0]);
    await user.click(noteButtons[1]);
    expect(noteButtons[0]).toHaveAttribute('aria-expanded', 'true');
    expect(noteButtons[1]).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('button', { name: /Hide notes/i })).toHaveLength(2);

    await user.click(noteButtons[0]);
    expect(noteButtons[0]).toHaveAttribute('aria-expanded', 'false');
    expect(noteButtons[1]).toHaveAttribute('aria-expanded', 'true');
  });

  it('renders inline alert fallback when clipboard access fails', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    const execSpy = vi.fn().mockReturnValue(false);
    Object.defineProperty(document, 'execCommand', {
      value: execSpy,
      configurable: true,
    });

    render(<App />);
    const copyButtons = screen.getAllByRole('button', { name: /^Copy email$/i });
    await user.click(copyButtons[0]);
    expect(execSpy).toHaveBeenCalledWith('copy');
    expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(1);
  });
});
