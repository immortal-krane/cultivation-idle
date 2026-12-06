import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// The idle audit, phase 2: short of supplies for the stage, the Body page names the one that runs out
// first and the nearest place to get more, not only how many sessions are covered.

const KEY = 'ascendant-dao:local:0';

test('short of supplies, it names what runs out first and where to get more', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.bank = {};
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Body · Physique' }).click();
  await page.getByRole('tab', { name: 'Body Road' }).click();
  await expect(page.getByText(/supplies for 0 of/).first()).toBeVisible();
  await expect(page.getByText(/runs out first: none left for a session\./).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /^Go for / }).first()).toBeVisible();
});
