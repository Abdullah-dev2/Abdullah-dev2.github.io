import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HeroSection } from '../src/sections/HeroSection';

describe('HeroSection', () => {
  it('renders identity, portrait, CV download, email copy, links, and verified metrics', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();

    render(<HeroSection onCopyEmail={onCopy} emailCopied={false} copyError={false} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Abdullah Hussien');
    expect(screen.getAllByAltText(/Portrait of Abdullah Hussien/i).length).toBeGreaterThanOrEqual(
      1
    );
    expect(screen.getByRole('link', { name: /Download resume/i })).toHaveAttribute(
      'href',
      '/resume.pdf'
    );
    expect(screen.getByText('50×')).toBeInTheDocument();
    expect(screen.getByText('~2,000')).toBeInTheDocument();
    expect(screen.getByText('400+')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Copy email/i }));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it('shows accessible alert message when clipboard copy is blocked', () => {
    render(<HeroSection onCopyEmail={vi.fn()} emailCopied={false} copyError={true} />);
    expect(screen.getByRole('alert')).toHaveTextContent('abdullahhussien200377@gmail.com');
  });
});
