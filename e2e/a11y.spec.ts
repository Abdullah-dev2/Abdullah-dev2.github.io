import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ALL_ROUTES = [
  '/',
  '/work/gocare-recommender/',
  '/work/llm-council/',
  '/work/neo-arabic-eval/',
  '/work/gocare-ai-agents/',
  '/work/seazera/',
  '/work/anibot/',
  '/work/hand-gesture-yolov5/',
];

test.describe('WCAG 2.2 AA accessibility and keyboard navigation', () => {
  for (const route of ALL_ROUTES) {
    test(`axe reports 0 WCAG 2.2 AA violations on ${route}`, async ({ page }, testInfo) => {
      test.skip(
        testInfo.project.name !== 'desktop' && testInfo.project.name !== 'mobile',
        'Axe runs on desktop and mobile projects'
      );
      const errors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });

      await page.goto(route);
      await page.waitForLoadState('networkidle');

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();

      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test('keyboard-only path reaches skip link, View résumé, Email me, a layer button, a Lab tab, and a case-study link', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Full keyboard path runs on desktop');
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // 1. Skip link is the very first Tab stop
    await page.keyboard.press('Tab');
    await expect(page.locator('a[href="#main"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();

    // 2. Tab to View résumé
    const tabUntil = async (predicate: () => Promise<boolean>, limit = 60) => {
      for (let i = 0; i < limit; i += 1) {
        if (await predicate()) return true;
        await page.keyboard.press('Tab');
      }
      return false;
    };

    expect(
      await tabUntil(async () =>
        page.evaluate(() => document.activeElement?.textContent?.trim() === 'View résumé')
      )
    ).toBe(true);

    // 3. Tab to Email me
    expect(
      await tabUntil(async () =>
        page.evaluate(() => document.activeElement?.textContent?.trim() === 'Email me')
      )
    ).toBe(true);

    // 4. Tab to a layer button in hero pipeline
    expect(
      await tabUntil(async () =>
        page.evaluate(() =>
          /01\s+Data/i.test(document.activeElement?.textContent?.trim() ?? '')
        )
      )
    ).toBe(true);

    // 5. Tab to a case-study link inside Work
    expect(
      await tabUntil(
        async () =>
          page.evaluate(() =>
            Boolean(
              document.activeElement?.getAttribute('href')?.startsWith('/work/') &&
                document.activeElement?.closest('#work')
            )
          ),
        80
      )
    ).toBe(true);

    // 6. Tab to a Lab tab and switch via ArrowRight
    expect(
      await tabUntil(
        async () =>
          page.evaluate(() => document.activeElement?.getAttribute('role') === 'tab'),
        80
      )
    ).toBe(true);

    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'LLM Council cost' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    expect(errors).toEqual([]);
  });
});
