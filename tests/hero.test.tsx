import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HeroSection } from '../src/sections/HeroSection';

describe('HeroSection', () => {
  it('renders human headline, portrait, real CV stats, resume CTA, and inline contact links', async () => {
    const user = userEvent.setup();
    const onExplore = vi.fn();
    const onCopy = vi.fn();

    render(<HeroSection onExploreWork={onExplore} onCopyEmail={onCopy} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/AI systems built to perform/i);
    expect(screen.getByAltText(/Portrait of Abdullah Hussien/i)).toBeInTheDocument();
    expect(screen.getByText('50×')).toBeInTheDocument();
    expect(screen.getByText('400+')).toBeInTheDocument();
    expect(screen.getByText('7th')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Download resume/i })).toHaveAttribute('href', '/resume.pdf');

    await user.click(screen.getByRole('button', { name: /View selected work/i }));
    expect(onExplore).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /abdullahhussien200377@gmail\.com/i }));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });
});
