import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import { CASE_STUDIES } from '../src/data/caseStudies';
import { ROUTES, resolve } from '../src/routes';

describe('Portfolio v6 application', () => {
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

  it('filters work cards and updates URL when a hero layer button is clicked', async () => {
    const user = userEvent.setup();
    const { container } = render(<App path="/" />);

    const evalButton = screen.getByRole('button', { name: /04 Evaluation/i });
    await user.click(evalButton);

    expect(window.location.search).toBe('?layer=evaluation');

    const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-work-card]'));
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      const layers = (card.dataset.layers ?? '').split(',');
      if (layers.includes('evaluation')) {
        expect(card.hidden).toBe(false);
      } else {
        expect(card.hidden).toBe(true);
      }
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

  it('wraps first use of jargon terms on Home and case study pages', () => {
    const { container: homeDom, unmount } = render(<App path="/" />);
    expect(homeDom.querySelector('[data-term="p50"]')).toBeInTheDocument();
    expect(homeDom.querySelector('[data-term="rps"]')).toBeInTheDocument();
    unmount();

    const { container: recDom, unmount: unmountRec } = render(
      <App path="/work/gocare-recommender/" />
    );
    expect(recDom.querySelector('[data-term="tfidf"]')).toBeInTheDocument();
    expect(recDom.querySelector('[data-term="embeddings"]')).toBeInTheDocument();
    expect(recDom.querySelector('[data-term="temporal-split"]')).toBeInTheDocument();
    expect(recDom.querySelector('[data-term="popularity-baseline"]')).toBeInTheDocument();
    expect(recDom.querySelector('[data-term="mlflow"]')).toBeInTheDocument();
    expect(recDom.querySelector('[data-term="grpc"]')).toBeInTheDocument();
    unmountRec();

    const { container: neoDom, unmount: unmountNeo } = render(<App path="/work/neo-arabic-eval/" />);
    expect(neoDom.querySelector('[data-term="peft"]')).toBeInTheDocument();
    expect(neoDom.querySelector('[data-term="pass1"]')).toBeInTheDocument();
    unmountNeo();

    const { container: seaDom } = render(<App path="/work/seazera/" />);
    expect(seaDom.querySelector('[data-term="map50"]')).toBeInTheDocument();
    expect(seaDom.querySelector('[data-term="dice-iou"]')).toBeInTheDocument();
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
