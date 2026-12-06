import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// The idle audit, phase 2: with no Soul Essence to spend, the Soul page names the nearest place you
// can actually get some, with a Go, so a player knows a little hunting pays for Deep sitting.

const KEY = 'ascendant-dao:local:0';

test('with no Essence to spend, it names the nearest source you can reach', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.soul.rank = 1;
  for (const k of Object.keys(save.bank)) if (k.includes('soul_essence') || k.includes('soul_dew')) delete save.bank[k];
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
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Soul Cultivation' }).click();
  const line = page.getByText(/Nearest Soul Essence you can reach:/).first();
  await expect(line).toBeVisible();
  await expect(line.getByRole('button', { name: /^Go for Soul Essence/ })).toBeVisible();
});
