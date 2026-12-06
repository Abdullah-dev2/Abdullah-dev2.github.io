import { expect, test } from '@playwright/test';

test.describe('WebGL-off, engine-failure and JavaScript-disabled fallbacks', () => {
  test('draws the particles with Canvas 2D on mobile and desktop when WebGL is disabled', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'webgl-off', 'Only runs in webgl-off project');
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    for (const vp of [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // No WebGL: the engine draws the same points with Canvas 2D, so the
      // particles still draw the name and the real text stays transparent.
      const top = page.locator('#top');
      await expect(top).toHaveAttribute('data-name', 'particles', { timeout: 10_000 });
      await expect(top).toHaveAttribute('data-particles', 'on', { timeout: 10_000 });
      const nameOpacity = await page
        .locator('.hero-name-line')
        .first()
        .evaluate((el) => Number(getComputedStyle(el).opacity));
      expect(nameOpacity).toBe(0);
      const inked = await page.locator('[data-testid="network-webgl"] canvas').evaluate((el) => {
        const canvas = el as HTMLCanvasElement;
        const ctx = canvas.getContext('2d');
        if (!ctx) return -1;
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let n = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) n += 1;
        return n;
      });
      expect(inked).toBeGreaterThan(500);

      await page.evaluate(() => {
        const top = document.getElementById('top')!;
        window.scrollTo({ top: top.offsetTop + top.offsetHeight - window.innerHeight * 0.9, behavior: 'instant' });
      });
      await expect(top).toHaveAttribute('data-stage', 'net');
      await expect(page.getByTestId('pipeline-svg')).toBeHidden();
    }
    expect(errors).toEqual([]);
  });

  test('keeps the DOM name and shows the SVG network when the particle engine fails to load', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'webgl-off', 'Only runs in webgl-off project');
    await page.route(/latentField-[^/]*\.js$/, (route) => route.abort());
    await page.goto('/');

    const top = page.locator('#top');
    await expect(top).toHaveAttribute('data-name', 'dom');
    await expect(top).toHaveAttribute('data-particles', 'off');
    await expect
      .poll(() => page.locator('.hero-name-line').first().evaluate((el) => Number(getComputedStyle(el).opacity)))
      .toBe(1);

    await page.evaluate(() => {
      const top = document.getElementById('top')!;
      window.scrollTo({ top: top.offsetTop + top.offsetHeight - window.innerHeight * 0.9, behavior: 'instant' });
    });
    await expect(top).toHaveAttribute('data-stage', 'net');
    const svgPanel = page.getByTestId('pipeline-svg');
    await expect(svgPanel).toBeVisible();
    const box = await svgPanel.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThan(120);
  });

  test('renders all work cards and supports the CSS-only ownership diagram toggle with JS disabled', async ({
    browser,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'No-JS check runs once on desktop');
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      javaScriptEnabled: false,
    });
    const page = await context.newPage();

    await page.goto('http://localhost:4173/');
    await expect(page.locator('h1')).toContainText('Abdullah');
    await expect(page.locator('#impact')).toBeVisible();

    const hiddenCards = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-work-card]'));
      return { total: cards.length, hidden: cards.filter((c) => c.hidden).length };
    });
    expect(hiddenCards.total).toBeGreaterThanOrEqual(7);
    expect(hiddenCards.hidden).toBe(0);

    // Case study diagram toggle works without JS
    await page.goto('http://localhost:4173/work/gocare-recommender/');
    const ownedLabel = page.locator('label', { hasText: 'What I owned' });
    await ownedLabel.click();

    const dimmedColor = await page
      .locator('[data-owned="false"] .diagram-node-text')
      .first()
      .evaluate((el) => getComputedStyle(el).color);
    // fg-3 = #8d877e = rgb(141, 135, 126)
    expect(dimmedColor).toBe('rgb(141, 135, 126)');

    await context.close();
  });
});
