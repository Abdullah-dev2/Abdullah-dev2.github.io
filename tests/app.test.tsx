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

  it('shows every section in recruiter order', () => {
    render(<App />);
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(['Experience', 'Projects', 'Skills & credentials', 'Let’s talk.']);
  });

  it('puts measured impact next to each Adwat project', () => {
    render(<App />);
    const role = screen.getByRole('article', { name: 'Adwat' });
    expect(within(role).getByText('Recommendation engine rewrite')).toBeInTheDocument();
    expect(within(role).getByText('50×')).toBeInTheDocument();
    expect(within(role).getByText('LLM Council v2')).toBeInTheDocument();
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
