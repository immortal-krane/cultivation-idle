import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { WIKI_PAGES } from '../src/wiki/wikiPages';

// The wiki (src/wiki/pages.tsx): its own pages on the site, read rather than played.

// WCAG 2.0/2.1 A and AA. Best-practice rules are left out on purpose: they flag opinions, not failures.
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('the wiki', () => {
  for (const page of WIKI_PAGES) {
    test(`${page.title} passes WCAG A and AA, and fits a 320px phone`, async ({ page: tab }) => {
      await tab.setViewportSize({ width: 320, height: 720 });
      await tab.goto(`/${page.path}/`);
      await expect(tab.getByRole('heading', { level: 1, name: page.title })).toBeVisible();
      const { violations } = await new AxeBuilder({ page: tab }).withTags(WCAG).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
      // Wide tables scroll inside themselves; the page never scrolls sideways.
      expect(await tab.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  }

  test('the title screen links to the beginner’s guide, and the guide links back to the game', async ({ page }) => {
    await page.goto('/');
    const guide = page.getByRole('link', { name: 'Beginner’s guide' });
    await expect(guide).toBeVisible();
    await guide.click();
    await expect(page.getByRole('heading', { level: 1, name: 'Getting started' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Play the game' })).toHaveAttribute('href', '/');
  });
});
