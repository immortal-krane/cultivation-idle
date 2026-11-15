import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Back to the main menu from Settings and in again (El [FATE] asked about an error on returning to
// the menu, 2026-11-15). The error was an account's: the game was drawn with nothing behind it while
// the roster loaded (platform/session.ts, returnToMenu). This walks the same door without an account.

const KEY = 'ascendant-dao:local:0';

test('returning to the main menu shows the menu, and Continue goes back in', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const save = readFileSync('e2e/.shot-save.json', 'utf8');
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  const open = page.getByRole('button', { name: 'Open menu' });
  if (await open.isVisible()) await open.click();
  await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item', { hasText: 'Settings' }).first().click();
  await page.getByRole('tablist', { name: 'Settings groups' }).getByRole('tab', { name: 'Account' }).click();
  await page.getByRole('button', { name: 'Main menu', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Main menu' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  expect(errors).toEqual([]);
});
