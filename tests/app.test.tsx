import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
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
    expect(screen.getAllByText(/Open to new roles/i).length).toBeGreaterThan(0);
    const resumeLinks = screen.getAllByRole('link', { name: /résumé/i });
    expect(resumeLinks.length).toBeGreaterThan(0);
    for (const link of resumeLinks) {
      expect(link).toHaveAttribute('href', '/resume.pdf');
      expect(link).toHaveAttribute('download');
    }
  });

  it('has no navigation menu, command palette or gesture demo', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByRole('button', { name: /menu/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText(/hand gesture/i)).not.toBeInTheDocument();
  });

  it('walks through the five pipeline chapters, then the summary and contact', () => {
    render(<App />);
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([
      'It starts with messy data.',
      'Meaning, not keywords.',
      'The right model for each job.',
      'Measured before it ships.',
      'Then it ships.',
      'That’s the loop.',
      'Abdullah in 60 seconds',
      'Let’s talk.',
    ]);
  });

  it('gives each chapter a stage so the particles know which scene to build', () => {
    const { container } = render(<App />);
    const stages = Array.from(container.querySelectorAll<HTMLElement>('[data-stage]')).map((el) => el.dataset.stage);
    expect(stages).toEqual(['0', '1', '2', '3', '4', '5', '6']);
  });

  it('lets a recruiter jump straight to the 60-second version', () => {
    render(<App />);
    const jumps = screen.getAllByRole('link', { name: /60-second version|in 60s/i });
    expect(jumps.length).toBeGreaterThan(0);
    for (const link of jumps) expect(link).toHaveAttribute('href', '#summary');
  });

  it('puts the measured impact in the summary', () => {
    render(<App />);
    const summary = screen.getByRole('region', { name: /Abdullah in 60 seconds/ });
    expect(within(summary).getByText(/Adwat, AI & Data team/)).toBeInTheDocument();
    expect(within(summary).getByText('SeaZera')).toBeInTheDocument();
    expect(within(summary).getByText(/Recommendation engine rewrite/)).toBeInTheDocument();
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

  it('falls back quietly when WebGL is unavailable', () => {
    render(<App />);
    expect(screen.getByTestId('latent-fallback')).toBeInTheDocument();
  });

  it('opens every external link safely in a new tab', () => {
    render(<App />);
    const external = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href')?.startsWith('http'));
    expect(external.length).toBeGreaterThan(4);
    for (const link of external) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
    }
  });
});
