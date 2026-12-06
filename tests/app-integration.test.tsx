import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import {
  CERTIFICATIONS,
  EDUCATION,
  FEATURED_SYSTEMS,
  HONORS,
  PROFILE,
  TIMELINE,
} from '../src/data/portfolio';
import { soundEngine } from '../src/lib/audio';
import { ContactSection, SiteFooter } from '../src/sections/ContactSection';
import { TimelineSection } from '../src/sections/TimelineSection';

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

describe('TimelineSection', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('renders all 5 timeline milestones, Education & Honors, and Certifications with visible defaults', () => {
    const { container } = render(<TimelineSection />);

    const section = document.getElementById('track');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'track-heading');

    // Scroll-scrubbed progress spine present with GPU transform origin
    const spine = screen.getByTestId('timeline-progress-spine');
    expect(spine).toBeInTheDocument();

    // All 5 timeline roles & organizations
    const timelineList = section?.querySelector('ol') as HTMLElement;
    expect(timelineList).toBeInTheDocument();
    for (const item of TIMELINE) {
      expect(within(timelineList).getByText(item.organization)).toBeInTheDocument();
      expect(within(timelineList).getByText(item.role)).toBeInTheDocument();
      expect(within(timelineList).getByText(item.period)).toBeInTheDocument();
      expect(within(timelineList).getByText(item.summary)).toBeInTheDocument();
    }

    // Adwat active indicator
    const adwatArticle = screen
      .getByText('Adwat Information Technology')
      .closest('article') as HTMLElement;
    expect(adwatArticle).toBeInTheDocument();
    expect(
      within(adwatArticle).getByTestId('timeline-active-indicator')
    ).toBeInTheDocument();

    // Education & Honors plate
    const educationSection = screen
      .getByRole('heading', { name: /Education & Honors/i })
      .closest('section') as HTMLElement;
    expect(within(educationSection).getByText(EDUCATION.degree)).toBeInTheDocument();
    expect(within(educationSection).getByText(EDUCATION.institution)).toBeInTheDocument();
    expect(within(educationSection).getByText(EDUCATION.graduationYear)).toBeInTheDocument();
    for (const honor of HONORS) {
      expect(screen.getByText(honor.title)).toBeInTheDocument();
      expect(screen.getByText(honor.issuer)).toBeInTheDocument();
    }

    // Certifications plate
    for (const cert of CERTIFICATIONS) {
      expect(screen.getByText(cert.title)).toBeInTheDocument();
      expect(screen.getByText(cert.issuer)).toBeInTheDocument();
    }

    // No content left hidden behind opacity-0 CSS
    const articles = container.querySelectorAll('article');
    expect(articles.length).toBeGreaterThanOrEqual(TIMELINE.length);
    articles.forEach((article) => {
      expect(article.className).not.toContain('opacity-0');
    });
  });

  it('keeps static full-scale timeline spine under prefers-reduced-motion', () => {
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    render(<TimelineSection />);

    const spine = screen.getByTestId('timeline-progress-spine');
    expect(spine).toBeInTheDocument();
    expect(screen.getByText('Adwat Information Technology')).toBeInTheDocument();
  });
});

describe('ContactSection and SiteFooter', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('renders closing headline, copy email state, contact links, and top-level footer telemetry', async () => {
    const user = userEvent.setup();
    const onCopyEmail = vi.fn();
    const onOpenPalette = vi.fn();

    const { rerender } = render(
      <>
        <main>
          <ContactSection onCopyEmail={onCopyEmail} emailCopied={false} />
        </main>
        <SiteFooter onOpenPalette={onOpenPalette} />
      </>
    );

    const section = document.getElementById('contact');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'contact-heading');

    const heading = document.getElementById('contact-heading');
    expect(heading).toHaveTextContent(/Let's build something/i);
    expect(heading).toHaveTextContent(/real\./i);

    const copyButton = screen.getByRole('button', { name: /Copy email/i });
    expect(copyButton).toHaveTextContent(PROFILE.email);
    await user.click(copyButton);
    expect(onCopyEmail).toHaveBeenCalledTimes(1);

    // Morph to Copied state + polite live status
    rerender(
      <>
        <main>
          <ContactSection onCopyEmail={onCopyEmail} emailCopied={true} />
        </main>
        <SiteFooter onOpenPalette={onOpenPalette} />
      </>
    );
    expect(screen.getByText(/Copied/i)).toBeInTheDocument();
    const liveRegion = screen.getByTestId('contact-copy-status');
    expect(liveRegion).toHaveAttribute('aria-live', 'polite');
    expect(liveRegion).toHaveTextContent(PROFILE.email);

    // Direct contact and credential links
    const mailtoLink = screen.getByRole('link', { name: /Send email/i });
    expect(mailtoLink).toHaveAttribute('href', `mailto:${PROFILE.email}`);

    const githubLink = screen.getByRole('link', { name: /GitHub/i });
    expect(githubLink).toHaveAttribute('href', PROFILE.githubUrl);
    expect(githubLink).toHaveAttribute('target', '_blank');
    expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');

    const linkedinLink = screen.getByRole('link', { name: /LinkedIn/i });
    expect(linkedinLink).toHaveAttribute('href', PROFILE.linkedinUrl);
    expect(linkedinLink).toHaveAttribute('target', '_blank');
    expect(linkedinLink).toHaveAttribute('rel', 'noopener noreferrer');

    const resumeLink = screen.getByRole('link', { name: /Resume PDF/i });
    expect(resumeLink).toHaveAttribute('href', PROFILE.resumePath);
    expect(resumeLink).toHaveAttribute('download');

    // Footer contentinfo telemetry
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByText(PROFILE.name)).toBeInTheDocument();
    expect(within(footer).getByText(PROFILE.domain)).toBeInTheDocument();
    expect(
      within(footer).getByText(/React 19 · GSAP · Three\.js · Lenis/i)
    ).toBeInTheDocument();

    const paletteHintBtn = within(footer).getByRole('button', {
      name: /Press ⌘K anywhere/i,
    });
    await user.click(paletteHintBtn);
    expect(onOpenPalette).toHaveBeenCalledTimes(1);
  });
});

describe('Full portfolio integration', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    soundEngine.setEnabled(false);
    window.scrollTo = vi.fn();
    setMatchMedia();
  });

  afterEach(() => {
    soundEngine.setEnabled(false);
    vi.restoreAllMocks();
    setMatchMedia();
  });

  it('mounts all 5 acts, opens Command Palette via Cmd+K, and copies email with feedback', async () => {
    sessionStorage.setItem('ah_boot_seen', '1');
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<App />);

    const main = screen.getByRole('main');
    const contentinfo = screen.getByRole('contentinfo');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(main).toBeInTheDocument();
    expect(contentinfo).toBeInTheDocument();
    expect(main).not.toContainElement(contentinfo);
    expect(
      screen.getAllByText(/Adwat Information Technology/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(/Kafr El-Sheikh University/i).length
    ).toBeGreaterThanOrEqual(1);

    // Open Command Palette via keyboard shortcut
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByPlaceholderText(/jump to a system/i)).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(
      screen.queryByPlaceholderText(/jump to a system/i)
    ).not.toBeInTheDocument();

    // Copy email in Contact finale
    await user.click(screen.getByRole('button', { name: /Copy email/i }));
    expect(writeText).toHaveBeenCalledWith('abdullahhussien200377@gmail.com');
    expect(screen.getByText(/Copied/i)).toBeInTheDocument();
  });

  it('provides skip link, opens CaseStudyDrawer and triggers simulator on Inspect, and supports sound toggle', async () => {
    sessionStorage.setItem('ah_boot_seen', '1');
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    Element.prototype.scrollIntoView = vi.fn();

    const user = userEvent.setup();
    const { container } = render(<App />);

    // Skip link points to #main-content
    const skipLink = screen.getByRole('link', {
      name: /Skip to main content/i,
    });
    expect(skipLink).toHaveAttribute('href', '#main-content');

    // Inspecting first featured system opens drawer and triggers its simulator nonce
    const gatewayRoot = container.querySelector('[data-run-nonce]');
    expect(gatewayRoot).toHaveAttribute('data-run-nonce', '0');

    const inspectButtons = screen.getAllByRole('button', {
      name: /Inspect Architecture/i,
    });
    await user.click(inspectButtons[0]);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-labelledby', 'case-study-drawer-title');
    expect(
      within(dialog).getByText(FEATURED_SYSTEMS[0].title)
    ).toBeInTheDocument();
    expect(gatewayRoot).toHaveAttribute('data-run-nonce', '1');

    // Close drawer via Escape
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Sound toggle flips aria-pressed cleanly
    const soundBtn = screen.getByRole('button', { name: /sound/i });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(soundBtn);
    expect(soundBtn).toHaveAttribute('aria-pressed', 'true');

    // Navigate via Navbar updates activeChapter without throwing
    const labNav = within(screen.getByRole('banner')).getByRole('button', {
      name: 'Lab',
    });
    await user.click(labNav);
    expect(labNav).toHaveAttribute('aria-current', 'location');
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();

    // Clipboard fallback when navigator.clipboard is unavailable checks execCommand result
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    const originalExecCommandDescriptor = Object.getOwnPropertyDescriptor(
      document,
      'execCommand'
    );
    const execCommandSpy = vi.fn().mockReturnValue(false);
    Object.defineProperty(document, 'execCommand', {
      value: execCommandSpy,
      configurable: true,
      writable: true,
    });

    try {
      fireEvent.click(screen.getByRole('button', { name: /Copy email/i }));
      await waitFor(() => {
        expect(execCommandSpy).toHaveBeenCalledWith('copy');
      });
      expect(screen.queryByText(/^Copied$/i)).not.toBeInTheDocument();

      execCommandSpy.mockReturnValue(true);
      fireEvent.click(screen.getByRole('button', { name: /Copy email/i }));
      await waitFor(() => {
        expect(screen.getByText(/^Copied$/i)).toBeInTheDocument();
      });
      expect(execCommandSpy).toHaveBeenCalledTimes(2);
    } finally {
      if (originalExecCommandDescriptor) {
        Object.defineProperty(document, 'execCommand', originalExecCommandDescriptor);
      } else {
        delete (document as { execCommand?: unknown }).execCommand;
      }
    }
  });

  it('closes only CommandPalette on Escape when stacked above an open CaseStudyDrawer', async () => {
    sessionStorage.setItem('ah_boot_seen', '1');
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const user = userEvent.setup();

    render(<App />);

    const inspectButtons = screen.getAllByRole('button', {
      name: /Inspect Architecture/i,
    });
    await user.click(inspectButtons[0]);

    const drawer = screen.getByRole('dialog', {
      name: FEATURED_SYSTEMS[0].title,
    });
    expect(drawer).toBeInTheDocument();

    // Open CommandPalette on top of CaseStudyDrawer via Ctrl+K
    await user.keyboard('{Control>}k{/Control}');
    const palette = screen.getByRole('dialog', { name: /Command palette/i });
    expect(palette).toBeInTheDocument();
    expect(palette.parentElement).toHaveClass('z-[55]');

    // First Escape closes only CommandPalette, leaving CaseStudyDrawer open
    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: /Command palette/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('dialog', { name: FEATURED_SYSTEMS[0].title })
    ).toBeInTheDocument();

    // Second Escape closes CaseStudyDrawer
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: FEATURED_SYSTEMS[0].title })
      ).not.toBeInTheDocument();
    });
  });
});
