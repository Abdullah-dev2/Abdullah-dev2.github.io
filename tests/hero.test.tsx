import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HeroFallbackSurface } from '../src/components/canvas/HeroFallbackSurface';
import HeroShaderCanvas from '../src/components/canvas/HeroShaderCanvas';
import { METRICS, PROFILE, TECH_MARQUEE } from '../src/data/portfolio';
import * as webglLib from '../src/lib/webgl';
import { HeroSection } from '../src/sections/HeroSection';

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

describe('HeroSection', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('renders positioning headline, telemetry metrics, and triggers CTAs', async () => {
    const user = userEvent.setup();
    const onExplore = vi.fn();
    const onPalette = vi.fn();

    render(
      <HeroSection onExploreSystems={onExplore} onOpenPalette={onPalette} />
    );

    const section = screen.getByRole('region', { name: /Introduction/i });
    expect(section).toHaveAttribute('id', 'hero');

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(/Engineering/i);
    expect(heading).toHaveTextContent(PROFILE.heroHeadlineAccent);
    expect(heading).toHaveTextContent(PROFILE.heroHeadlineSuffix);
    expect(screen.getByText(PROFILE.heroSubheadline)).toBeInTheDocument();

    for (const metric of METRICS) {
      expect(screen.getByText(metric.value)).toBeInTheDocument();
      expect(screen.getByText(metric.label)).toBeInTheDocument();
    }
    expect(screen.getByText('450+')).toBeInTheDocument();
    expect(screen.getByText('<200ms')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Explore Systems/i }));
    expect(onExplore).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Command Palette/i }));
    expect(onPalette).toHaveBeenCalledTimes(1);
  });

  it('renders the tech stack marquee and stays legible under reduced motion', () => {
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });

    render(
      <HeroSection onExploreSystems={vi.fn()} onOpenPalette={vi.fn()} />
    );

    for (const item of TECH_MARQUEE) {
      expect(screen.getAllByText(item).length).toBeGreaterThanOrEqual(1);
    }

    expect(screen.getByTestId('hero-fallback-surface')).toBeInTheDocument();
    expect(screen.getByTestId('hero-marquee-track').children).toHaveLength(1);
  });

  it('handles scroll-velocity marquee acceleration, pointer hover, and lazy WebGL fallback cleanly', async () => {
    const canUseSpy = vi.spyOn(webglLib, 'canUseWebGL').mockReturnValue(true);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { unmount } = render(
      <HeroSection onExploreSystems={vi.fn()} onOpenPalette={vi.fn()} />
    );

    const marqueeTrack = screen.getByTestId('hero-marquee-track');
    expect(marqueeTrack.children).toHaveLength(2);

    Object.defineProperty(window, 'scrollY', { value: 180, configurable: true });
    fireEvent.scroll(window);
    fireEvent.mouseEnter(marqueeTrack.parentElement as HTMLElement);
    fireEvent.mouseLeave(marqueeTrack.parentElement as HTMLElement);

    await waitFor(() => {
      expect(screen.getByTestId('hero-fallback-surface')).toBeInTheDocument();
    });

    unmount();
    canUseSpy.mockRestore();
    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });
});

describe('HeroShaderCanvas & HeroFallbackSurface', () => {
  it('renders HeroFallbackSurface as an aria-hidden architectural contour backdrop', () => {
    render(<HeroFallbackSurface />);
    const fallback = screen.getByTestId('hero-fallback-surface');
    expect(fallback).toHaveAttribute('aria-hidden', 'true');
  });

  it('degrades gracefully to HeroFallbackSurface when WebGL context creation fails', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { unmount } = render(<HeroShaderCanvas />);
    expect(screen.getByTestId('hero-fallback-surface')).toBeInTheDocument();
    unmount();

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });
});
