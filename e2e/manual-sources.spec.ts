import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Idle audit, Phase 3 row 8: an unfound manual says where its scroll comes from, with Go, instead of
// "Manual scrolls drop from enemies and dungeons" on every card.

const KEY = 'ascendant-dao:local:0';

test('an unfound manual names where its scroll comes from', async ({ page }) => {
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
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Techniques' }).first().click();
  await page.getByRole('tab', { name: 'Methods' }).click();
  const unfound = page.locator('[data-focus^="manual:"]').filter({ hasText: '???' });
  await expect(unfound.first()).toBeVisible();
  await expect(unfound.filter({ hasText: /Its scroll: / }).first()).toBeVisible();
  await expect(page.getByText('Manual scrolls drop from enemies and dungeons.')).toHaveCount(await unfound.count() - (await unfound.filter({ hasText: /Its scroll: / }).count()));
});
