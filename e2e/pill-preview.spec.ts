import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The Storage Ring's "One now gives" in your own numbers (2026-12-05): a Spirit Fruit on roots with
// no room left says so before it is eaten, and Use 5 on it eats none and says why once.

const KEY = 'ascendant-dao:local:0';

function fullRootsWithFruit(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  for (const e of save.player.root.elements) e.purity = 100;
  save.bank.heaven_defying_fruit = 5;
  return JSON.stringify(save);
}

async function enter(page: Page, save: string) {
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) {
    await away.getByRole('button', { name: 'Close' }).click();
    await expect(away).toBeHidden();
  }
}

test('a Spirit Fruit on full roots says it would not be taken', async ({ page }) => {
  await enter(page, fullRootsWithFruit());
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Storage Ring' }).first().click();
  await page.getByRole('button', { name: /Heaven-Defying Spirit Fruit/ }).first().click();
  await expect(page.getByText('Not taken now: every spirit root is already at 100 purity.')).toBeVisible();
  await expect(page.getByText(/root nothing \(already 100\)/)).toBeVisible();
});
