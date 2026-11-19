import { readFileSync } from 'node:fs';
import { expect, test, type ConsoleMessage, type Page } from '@playwright/test';

// Walks every screen in the side panel on a cultivator advanced enough to have unlocked them all,
// and asserts each one renders without throwing. A page that crashes still "passes" a unit test
// suite, because the crash happens in React and not in the engine — this is the net for that.

const SAVE = readFileSync('e2e/.shot-save.json', 'utf8');
const KEY = 'ascendant-dao:local:0';

async function enter(page: Page) {
  await page.addInitScript(([key, save]) => localStorage.setItem(key, save), [KEY, SAVE] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  // The fixture save is old, so "While you were away" opens over the game and blocks every click.
  const away = page.getByRole('dialog').getByRole('button', { name: 'Continue cultivating' });
  if (await away.waitFor({ timeout: 5_000 }).then(() => true, () => false)) await away.click();
  await expect(page.locator('.modal-backdrop')).toHaveCount(0);
}

test('every screen in the side panel renders', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m: ConsoleMessage) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  await enter(page);
  const nav = page.getByRole('navigation', { name: 'Sections' });

  // The sidebar is the source of truth: read every page button it renders now, so a page added,
  // renamed or removed is walked (or dropped) without editing this file. Page buttons carry an
  // icon span; the group fold toggles and the arrange controls do not.
  const items = nav.locator('button:has(> span.icon)');
  const labels = (await items.locator('> span:not(.icon):not(.pulse):not(.lvl):not(.nav-dot)').allInnerTexts()).map((t) => t.trim());
  expect(labels.length, 'the sidebar listed almost nothing').toBeGreaterThan(25);
  expect(labels, 'a page the sidebar should list').toContain('Enchanting');

  for (const [i, label] of labels.entries()) {
    await items.nth(i).click();
    await expect(items.nth(i), `${label} did not become the current page`).toHaveAttribute('aria-current', 'page');
    // Every screen must put a heading up. A blank page is the failure this is hunting.
    await expect(page.locator('#main h1, #main h2, #main h3').first(), `${label} rendered nothing`).toBeVisible({
      timeout: 15_000,
    });
  }

  expect(errors, 'console errors while walking the side panel').toEqual([]);
});
