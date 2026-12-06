import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Idle audit, Phase 5 #3: the Ward starts on Guard (pressing lost the junior in most tries for a
// fighter not well ahead), and choosing Press says so.

const KEY = 'ascendant-dao:local:0';

test('the Ward starts on Guard, and Press says who it is for', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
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
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /Martial Stage/ }).first().click();
  await page.getByRole('tab', { name: 'The Arena' }).click();
  const stance = page.getByRole('combobox', { name: 'How you stand' });
  await expect(stance).toHaveValue('guard');
  await expect(page.getByText(/Pressing is for a fighter well ahead/)).toHaveCount(0);
  await stance.selectOption('press');
  await expect(page.getByText(/Pressing is for a fighter well ahead/)).toBeVisible();
});
