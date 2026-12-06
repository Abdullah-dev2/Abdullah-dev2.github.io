import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';

describe('Portfolio page', () => {
  let getContextSpy: { mockRestore: () => void };

  beforeEach(() => {
    getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    getContextSpy.mockRestore();
  });

  it('renders the landmarks with the footer outside main', () => {
    render(<App />);
    const main = screen.getByRole('main');
    const footer = screen.getByRole('contentinfo');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(main).not.toContainElement(footer);
  });

  it('leads with name, role, availability and the résumé', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Abdullah\s*Hussien/);
    const resumeLinks = screen.getAllByRole('link', { name: /résumé/i });
    expect(resumeLinks.length).toBeGreaterThan(0);
  });

  it('copies the email and confirms it', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    render(<App />);
    await user.click(screen.getAllByRole('button', { name: /copy email/i })[0]);
    expect(writeText).toHaveBeenCalledWith('abdullahhussien200377@gmail.com');
    expect(screen.getAllByText(/Email copied/i).length).toBeGreaterThan(0);
  });

  it('shows the address when the clipboard is blocked', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    Object.defineProperty(document, 'execCommand', { value: vi.fn().mockReturnValue(false), configurable: true });

    render(<App />);
    await user.click(screen.getAllByRole('button', { name: /copy email/i })[0]);
    expect(screen.getByText(/Clipboard blocked/i)).toBeInTheDocument();
  });

  it('opens every external link safely in a new tab', () => {
    render(<App />);
    const external = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href')?.startsWith('http'));
    expect(external.length).toBeGreaterThan(3);
    for (const link of external) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
    }
  });
});
