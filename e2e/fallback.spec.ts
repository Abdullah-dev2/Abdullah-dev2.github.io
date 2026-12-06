import { expect, test } from '@playwright/test';

test.describe('WebGL-off and JavaScript-disabled fallbacks', () => {
  test('shows PipelineSvg with no empty gap over 240px when WebGL is disabled', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'webgl-off', 'Only runs in webgl-off project');
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const svgPanel = page.getByTestId('pipeline-svg');
    await expect(svgPanel).toBeVisible();
    const box = await svgPanel.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThan(150);

    // Check no > 240px vertical void between hero copy and pipeline or impact strip
    const gapToImpact = await page.evaluate(() => {
      const svg = document.querySelector('[data-testid="pipeline-svg"]');
      const stage = document.querySelector('[data-testid="stage-card"]');
      const impact = document.getElementById('impact');
      if (!svg || !stage || !impact) return 999;
      return impact.getBoundingClientRect().top - stage.getBoundingClientRect().bottom;
    });
    expect(gapToImpact).toBeLessThanOrEqual(240);
    expect(errors).toEqual([]);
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
