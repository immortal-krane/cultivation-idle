import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// Idle audit, Phase 3 row 7: Go from an item card's sources sets the way back, as the breakthrough
// panel and the queue do, so the player returns to the item they were looking at.

const KEY = 'ascendant-dao:local:0';

async function enter(page: Page) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  save.bank.spirit_grass = Math.max(1, save.bank.spirit_grass ?? 0);
  await page.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(k, v);
      sessionStorage.setItem('seeded', '1');
    }
  }, [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
}

test('Go from a Storage Ring item sets the way back to it', async ({ page }) => {
  await enter(page);
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /Storage Ring/ }).first().click();
  await page.locator('[data-focus="item:spirit_grass"]').first().click();
  await page.getByText(/^Where it comes from/).click();
  const origins = page.locator('details[open]').filter({ hasText: 'Herb Gathering' }).first();
  await origins.getByRole('button', { name: 'Go', exact: true }).first().click();
  const bar = page.getByRole('region', { name: 'Back to your plan' });
  await expect(bar).toContainText('Spirit Grass in the Storage Ring');
  await bar.getByRole('button', { name: /^Back to / }).click();
  await expect(page.locator('[data-focus="item:spirit_grass"]').first()).toBeVisible();
});
