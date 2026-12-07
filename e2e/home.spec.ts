import { expect, test } from '@playwright/test';

const CASE_ROUTES = [
  '/work/gocare-recommender/',
  '/work/llm-council/',
  '/work/neo-arabic-eval/',
  '/work/gocare-ai-agents/',
  '/work/seazera/',
  '/work/anibot/',
  '/work/hand-gesture-yolov5/',
];

test.describe('Home, first screen, unified 3D cockpit, and case studies', () => {
  test('renders home with zero console errors, zero Google Fonts requests, and exact h1 name', async ({
    page,
    browserName,
  }, testInfo) => {
    void browserName;
    const errors: string[] = [];
    const googleFontRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('request', (req) => {
      const url = req.url();
      if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')) {
        googleFontRequests.push(url);
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    expect(googleFontRequests).toEqual([]);

    const h1Name = await page.locator('h1').evaluate((el) => el.textContent?.replace(/\s+/g, ' ').trim());
    expect(h1Name).toBe('Abdullah Hussien');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(overflow).toBe(true);

    if (testInfo.project.name === 'desktop') {
      const impactTop = await page.locator('#impact').evaluate((el) => el.getBoundingClientRect().top);
      expect(impactTop).toBeLessThanOrEqual(820);

      const docHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      expect(docHeight).toBeLessThanOrEqual(5500);
    }

    if (testInfo.project.name === 'mobile') {
      const emailBottom = await page
        .locator('#top a', { hasText: 'Email me' })
        .evaluate((el) => el.getBoundingClientRect().bottom);
      expect(emailBottom).toBeLessThanOrEqual(760);

      const docHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      expect(docHeight).toBeLessThanOrEqual(6400);

      // All 4 headline metrics are visible on 390x844
      const visibleMetrics = await page.locator('#impact li:visible').count();
      expect(visibleMetrics).toBe(4);

      // Status dot in About must be 6x6 (not squished)
      const dotBox = await page.getByTestId('current-role-dot').boundingBox();
      expect(dotBox).not.toBeNull();
      expect(Math.round(dotBox!.width)).toBe(6);
      expect(Math.round(dotBox!.height)).toBe(6);

      // Adwat AI Platform full text must be readable (not line-clamped)
      const platformCard = page.locator('[data-work-card="adwat-ai-platform"]');
      await expect(platformCard).toContainText('660 unit and 135 end-to-end tests');

      // Contact email must never end any wrapped line with <= 3 characters
      const minLineLen = await page.getByTestId('contact-email').evaluate((el) => {
        const range = document.createRange();
        const textNodes: Text[] = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let n = walker.nextNode();
        while (n) {
          textNodes.push(n as Text);
          n = walker.nextNode();
        }
        const lines = new Map<number, string>();
        for (const tn of textNodes) {
          const text = tn.textContent ?? '';
          for (let i = 0; i < text.length; i += 1) {
            range.setStart(tn, i);
            range.setEnd(tn, i + 1);
            const rect = range.getBoundingClientRect();
            const key = Math.round(rect.top / 4);
            lines.set(key, (lines.get(key) ?? '') + text[i]);
          }
        }
        const lengths = Array.from(lines.values()).map((s) => s.trim().length);
        return Math.min(...lengths);
      });
      expect(minLineLen).toBeGreaterThan(3);
    }

    if (testInfo.project.name === 'reduced-motion') {
      const hiddenReveals = await page.evaluate(() => {
        const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
        return nodes.filter((el) => Number(getComputedStyle(el).opacity) < 0.99).length;
      });
      expect(hiddenReveals).toBe(0);

      const heroAnims = await page.evaluate(() => {
        const hero = document.getElementById('top');
        if (!hero) return 0;
        return document.getAnimations().filter((a) => {
          const target = (a.effect as KeyframeEffect | null)?.target as Node | null;
          return target ? hero.contains(target) : false;
        }).length;
      });
      expect(heroAnims).toBe(0);
    }

    expect(errors).toEqual([]);
  });

  test('unified 3D cockpit morphs cleanly, manages drawer history without Back-button loop, and returns to top from footer', async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/?ref=initial');
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#top')).toHaveAttribute('data-stage', 'hero');

    // Scroll into the sticky showcase (#work): particle name morphs into the 6-layer network.
    await page.evaluate(() => {
      window.scrollTo({ top: Math.round(window.innerHeight * 0.85), behavior: 'instant' });
    });
    await expect(page.locator('#top')).toHaveAttribute('data-stage', 'net');

    // Scroll further down: verify projects step automatically on vertical scroll.
    await page.evaluate(() => {
      window.scrollTo({ top: Math.round(window.innerHeight * 1.45), behavior: 'instant' });
    });
    if (testInfo.project.name === 'desktop' || testInfo.project.name === 'reduced-motion') {
      await expect(page.locator('#work button[aria-current="true"]').first()).toBeVisible();
    }

    const metrics = () =>
      page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      }));
    expect((await metrics()).overflow).toBe(false);

    if (testInfo.project.name === 'desktop' || testInfo.project.name === 'reduced-motion') {
      await page.locator('#work button:visible', { hasText: 'GoCare Recommender' }).first().click();
      expect((await metrics()).overflow).toBe(false);

      await page.locator('#work a:visible', { hasText: 'Show more details' }).first().click();
      await expect(page).toHaveURL(/\/work\/gocare-recommender\/$/);
      const drawer = page.getByRole('dialog');
      await expect(drawer).toBeVisible();

      // Switch inside drawer via Next -> Close -> Browser Back must NOT re-open the drawer.
      await drawer.getByRole('link', { name: /LLM Council v2/i }).first().click();
      await expect(page).toHaveURL(/\/work\/llm-council\/$/);
      await drawer.getByRole('button', { name: /Close project details/i }).click();
      await expect(drawer).toBeHidden();
      await expect(page).toHaveURL(/\/$/);

      await page.goBack();
      await expect(page).toHaveURL(/\?ref=initial/);
      await expect(drawer).toBeHidden();
    } else {
      await page.locator('#work button:visible', { hasText: 'AniBot' }).first().click();
      await expect(page.locator('[data-work-card="anibot"]')).toHaveAttribute('data-active', 'true');
    }

    // Footer "Back to top" must return to y = 0 (not trapped mid-page)
    await page.locator('footer a', { hasText: 'Back to top' }).click();
    await expect
      .poll(() => page.evaluate(() => window.scrollY), { timeout: 3000 })
      .toBeLessThan(40);

    expect(errors).toEqual([]);
  });

  test('filters work from the 05 Evaluation layer and hides non-matching items', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    const evalBtn = page.locator('#work button', { hasText: /05\s+Evaluation/i });
    await evalBtn.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\?layer=evaluation/);

    const visibleEvaluationCheck = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-work-card]'));
      return cards.length === 8 && cards.every((card) => {
        const hasEval = (card.dataset.layers ?? '').split(',').includes('evaluation');
        return card.hidden === !hasEval;
      });
    });
    expect(visibleEvaluationCheck).toBe(true);
    expect(errors).toEqual([]);
  });

  test('opens a Term popover with Enter and closes it with Esc', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    const termBtn = page.locator('[data-term="p50"]:visible').first();
    const popId = await termBtn.getAttribute('popovertarget');
    expect(popId).toBeTruthy();

    await termBtn.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator(`#${popId}`)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.locator(`#${popId}`)).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('AskSheet closes cleanly when clicking internal #about links', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'AskSheet hash-link flow runs once on desktop');
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await page.getByRole('button', { name: /Ask me anything/i }).click();
    const dialog = page.getByRole('dialog', { name: 'Ask about me' });
    await expect(dialog).toBeVisible();

    const input = dialog.getByRole('textbox', { name: /ask a question about abdullah/i });
    await input.fill('What is your tech stack?');
    await input.press('Enter');

    await dialog.getByRole('link', { name: 'All skills' }).click();
    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('handles unknown fallback routes cleanly with zero hydration errors', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Fallback 404 route check runs once on desktop');
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/does-not-exist');
    await expect(page.locator('h1')).toHaveText('Page not found');
    await expect.poll(() => page.title()).toContain('Page not found');
    expect(errors).toEqual([]);
  });

  test('maintains zero horizontal overflow and zero hidden truncation across 1280x720, 1024x768, and 360x640', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Cross-viewport matrix runs once from desktop project');
    for (const vp of [
      { width: 1280, height: 720 },
      { width: 1024, height: 768 },
      { width: 360, height: 640 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      const overflowHero = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      expect(overflowHero, `${vp.width}x${vp.height} hero`).toBe(true);

      await page.evaluate(() => {
        window.scrollTo({ top: Math.round(window.innerHeight * 0.9), behavior: 'instant' });
      });
      await expect(page.locator('#top')).toHaveAttribute('data-stage', 'net');

      await page.locator('#work button:visible', { hasText: 'Adwat AI Platform' }).first().click();
      await expect(page.locator('#work')).toContainText('660 unit and 135 end-to-end tests');

      const overflowCockpit = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      expect(overflowCockpit, `${vp.width}x${vp.height} cockpit`).toBe(true);
    }
  });

  test('renders print stylesheet with white background on case study page', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Print check runs once on desktop');
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/work/gocare-recommender/');
    await page.emulateMedia({ media: 'print' });
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(255, 255, 255)');
    expect(errors).toEqual([]);
  });

  test('verifies external links have safe rel attributes and return HTTP < 400', async ({
    page,
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'External link check runs once on desktop');
    const urls = new Set<string>();

    for (const route of ['/', ...CASE_ROUTES]) {
      await page.goto(route);
      const links = await page.locator('a[href^="http"]').evaluateAll((els) =>
        els.map((a) => ({
          href: a.getAttribute('href') ?? '',
          target: a.getAttribute('target') ?? '',
          rel: a.getAttribute('rel') ?? '',
        })),
      );
      for (const link of links) {
        if (link.target === '_blank') {
          expect(link.rel, link.href).toBe('noopener noreferrer');
        }
        expect(link.href.toLowerCase()).not.toContain('medical-chatbot');
        urls.add(link.href);
      }
    }

    for (const url of urls) {
      if (url.includes('linkedin.com')) continue; // LinkedIn returns 999 to automated clients
      const res = await request.get(url, { timeout: 20_000 });
      expect(res.status(), url).toBeLessThan(400);
    }
  });
});
