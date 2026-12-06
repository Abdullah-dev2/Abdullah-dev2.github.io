import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';

describe('Full portfolio integration', () => {
  let getContextSpy: { mockRestore: () => void };

  beforeEach(() => {
    getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    getContextSpy.mockRestore();
  });

  it('renders immediately without blocking preloader, keeps footer outside main, and shows toast on copy', async () => {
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

    // No preloader blocking heading
    expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
    // Fluid fallback renders smoothly when canvas context unavailable
    expect(screen.getByTestId('fluid-static-wash')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Copy email$/i }));
    expect(writeText).toHaveBeenCalledWith('abdullahhussien200377@gmail.com');
    expect(screen.getByText(/Copied abdullahhussien200377@gmail\.com/i)).toBeInTheDocument();
  });

  it('shows recovery error toast when both clipboard API and execCommand fail', async () => {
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
    await user.click(screen.getByRole('button', { name: /^Copy email$/i }));
    expect(execSpy).toHaveBeenCalledWith('copy');
    expect(screen.getByText(/Copy blocked — email:/i)).toBeInTheDocument();
  });

  it('closes only CommandPalette on Escape when stacked over ProjectDrawer', async () => {
    const user = userEvent.setup();
    render(<App />);

    const readButtons = screen.getAllByRole('button', { name: /Read overview/i });
    await user.click(readButtons[0]);
    expect(screen.getByRole('dialog', { name: /SeaZera/i })).toBeInTheDocument();

    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByRole('dialog', { name: /Quick navigation/i })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /Quick navigation/i })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: /SeaZera/i })).toBeInTheDocument();
  });
});
