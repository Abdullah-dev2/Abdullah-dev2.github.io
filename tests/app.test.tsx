import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import { CASE_STUDIES } from '../src/data/caseStudies';
import { ROUTES, resolve } from '../src/routes';

describe('Portfolio v8 application', () => {
  let getContextSpy: { mockRestore: () => void };

  beforeEach(() => {
    getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    getContextSpy.mockRestore();
  });

  it('renders banner, primary navigation, main, and contentinfo outside main', () => {
    render(<App path="/" />);
    const main = screen.getByRole('main');
    const footer = screen.getByRole('contentinfo');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
    expect(main).not.toContainElement(footer);
  });

  it('gives the hero h1 the exact accessible name Abdullah Hussien', () => {
    render(<App path="/" />);
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.textContent?.replace(/\s+/g, ' ').trim()).toBe('Abdullah Hussien');
  });

  it('announces copy-email success and failure in the shared role="status" region', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    const { unmount } = render(<App path="/" />);
    const copyBtns = screen.getAllByRole('button', { name: /copy email address/i });
    await user.click(copyBtns[0]);
    expect(writeText).toHaveBeenCalledWith('abdullahhussien200377@gmail.com');
    const statuses = screen.getAllByRole('status');
    expect(statuses.some((el) => el.textContent === 'Email address copied.')).toBe(true);
    unmount();

    // Failure path
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    Object.defineProperty(document, 'execCommand', {
      value: vi.fn().mockReturnValue(false),
      configurable: true,
    });

    render(<App path="/" />);
    await user.click(screen.getAllByRole('button', { name: /copy email address/i })[0]);
    const failStatuses = screen.getAllByRole('status');
    expect(
      failStatuses.some(
        (el) => el.textContent === 'Copy blocked. The address is shown in the Contact section.'
      )
    ).toBe(true);
  });

  it('filters work by pipeline layer, inspects projects in the 3D cockpit, and opens the slide-over spec drawer with URL sync', async () => {
    const proto = HTMLDialogElement.prototype as HTMLDialogElement & {
      showModal: () => void;
      close: () => void;
    };
    const original = { showModal: proto.showModal, close: proto.close };
    proto.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    proto.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };

    try {
      const user = userEvent.setup();
      const { container } = render(<App path="/" />);

      // Filter by 05 Evaluation layer
      await user.click(screen.getByRole('button', { name: /05\s*Evaluation/i }));
      expect(window.location.search).toBe('?layer=evaluation');
      const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-work-card]'));
      expect(cards.length).toBe(8);
      for (const card of cards) {
        const layers = (card.dataset.layers ?? '').split(',');
        expect(card.hidden).toBe(!layers.includes('evaluation'));
      }

      // Reset to All layers
      await user.click(screen.getByRole('button', { name: /^All \(8\)$/i }));
      expect(window.location.search).toBe('');

      // Select AniBot in the desktop rail and open its slide-over Bento Spec Drawer
      const anibotBtns = screen.getAllByRole('button', { name: /AniBot/i });
      await user.click(anibotBtns[0]);
      const moreDetailsLinks = screen.getAllByRole('link', { name: /Show more details/i });
      await user.click(moreDetailsLinks[0]);

      expect(window.location.pathname).toBe('/work/anibot/');
      const drawer = await screen.findByRole('dialog', { name: 'AniBot' });
      expect(drawer).toHaveAttribute('open');

      await user.click(within(drawer).getByRole('button', { name: /Close project details/i }));
      expect(window.location.pathname).toBe('/');
    } finally {
      proto.showModal = original.showModal;
      proto.close = original.close;
    }
  });

  it('answers a typed question from the site facts, admits when it does not know, and links to the network', async () => {
    const proto = HTMLDialogElement.prototype as HTMLDialogElement & {
      showModal: () => void;
      close: () => void;
    };
    const original = { showModal: proto.showModal, close: proto.close };
    proto.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    proto.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };

    try {
      const user = userEvent.setup();
      render(<App path="/" />);

      await user.click(screen.getByRole('button', { name: /Ask me anything/i }));
      const dialog = await screen.findByRole('dialog', { name: 'Ask about me' });
      const input = within(dialog).getByRole('textbox', { name: /ask a question about abdullah/i });

      await user.type(input, 'are you open to relocation?{Enter}');
      expect(
        await within(dialog).findByText(/Open to remote, hybrid, or on-site roles worldwide/, { selector: '.panel-in p' })
      ).toBeInTheDocument();
      expect(within(dialog).getByText(/closest match/i)).toHaveTextContent(/cosine \d\.\d\d/);

      await user.type(input, 'what is the capital of france{Enter}');
      expect(await within(dialog).findByText(/rather not make one up/i, { selector: '.panel-in p' })).toBeInTheDocument();

      await user.click(within(dialog).getByRole('button', { name: 'Why hire you?' }));
      expect(await within(dialog).findByText(/I ship AI to production/, { selector: '.panel-in p' })).toBeInTheDocument();

      // The hire answer is illustrated by the Production layer of the 6-layer network.
      await user.click(within(dialog).getByRole('button', { name: /See it in the network: Production/i }));
      expect(dialog).not.toHaveAttribute('open');
      expect(window.location.search).toBe('?layer=production');
    } finally {
      proto.showModal = original.showModal;
      proto.close = original.close;
    }
  });

  it('resolves every configured route plus 404 fallback', () => {
    expect(resolve('/')).toEqual({ path: '/', kind: 'home' });
    expect(resolve('/index.html')).toEqual({ path: '/', kind: 'home' });

    for (const r of ROUTES) {
      if (r.kind === 'case') {
        expect(resolve(r.path)).toEqual({ path: r.path, kind: 'case', slug: r.slug });
        expect(resolve(r.path.slice(0, -1))).toEqual({ path: r.path, kind: 'case', slug: r.slug });
      }
    }

    expect(resolve('/does-not-exist/')).toEqual({ path: '/does-not-exist/', kind: 'notFound' });
  });

  it('shares zero paragraph text between hero and About, and About has no middot separators', () => {
    const { container } = render(<App path="/" />);
    const hero = container.querySelector('#top')!;
    const about = container.querySelector('#about')!;

    const heroParas = new Set(
      Array.from(hero.querySelectorAll('p'))
        .map((p) => p.textContent?.trim())
        .filter((t): t is string => Boolean(t && t.length > 20))
    );
    const aboutParas = Array.from(about.querySelectorAll('p'))
      .map((p) => p.textContent?.trim())
      .filter((t): t is string => Boolean(t && t.length > 20));

    for (const p of aboutParas) {
      expect(heroParas.has(p)).toBe(false);
    }

    expect(about.textContent).not.toContain('·');
    expect(container.querySelector('#summary')).toBeInTheDocument();
  });

  it('wraps first use of every glossary term appearing in rendered HTML on Home and every case study page', () => {
    const termMatchers: { key: string; re: RegExp }[] = [
      { key: 'p50', re: /\b(?:p50\s*\/\s*median latency|median latency|p50)\b/i },
      { key: 'rps', re: /\brequests per second\b/i },
      { key: 'tfidf', re: /\bTF-IDF\b/ },
      { key: 'embeddings', re: /\bembeddings?\b/i },
      { key: 'grpc', re: /\bgRPC\b/ },
      { key: 'mlflow', re: /\bMLflow(?:\s+model)?\s+registry\b/i },
      { key: 'temporal-split', re: /\btemporal split\b/i },
      { key: 'popularity-baseline', re: /\bpopularity baseline\b/i },
      { key: 'rag', re: /\bRAG\b/ },
      { key: 'peft', re: /\bPEFT(?:\s*\/\s*LoRA)?\b/ },
      { key: 'pass1', re: /\bpass@1\b/i },
      { key: 'map50', re: /\bmAP@0\.5\b/i },
      { key: 'dice-iou', re: /\b(?:Dice\s*\/\s*IoU|Dice\b|IoU\b)/ },
    ];

    for (const route of ROUTES) {
      const { container, unmount } = render(<App path={route.path} />);
      const main = container.querySelector('main')!;
      // Clone and remove popover definitions so we inspect visible page copy only.
      const clone = main.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('[popover]').forEach((el) => el.remove());
      const visibleText = clone.textContent ?? '';

      for (const { key, re } of termMatchers) {
        if (re.test(visibleText)) {
          expect(
            main.querySelector(`[data-term="${key}"]`),
            `Expected ${route.path} to wrap first use of "${key}" in <Term>`
          ).toBeInTheDocument();
        }
      }
      unmount();
    }
  });

  it('renders every case study page without skipping heading levels and with safe external links', () => {
    for (const study of CASE_STUDIES) {
      const { container, unmount } = render(<App path={`/work/${study.slug}/`} />);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(study.title);

      const headings = Array.from(container.querySelectorAll('h1, h2, h3, h4')).map((h) =>
        Number(h.tagName.slice(1))
      );
      let prev = 1;
      for (const level of headings) {
        expect(level, study.slug).toBeLessThanOrEqual(prev + 1);
        prev = level;
      }

      const links = within(container).getAllByRole('link');
      for (const link of links) {
        if (link.getAttribute('target') === '_blank') {
          expect(link.getAttribute('rel')).toBe('noopener noreferrer');
        }
        expect((link.getAttribute('href') ?? '').toLowerCase()).not.toContain('medical-chatbot');
      }

      unmount();
    }
  });
});
