import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// On a phone the chosen item rises as a sheet whose name and actions stay pinned at its top. The
// pinned head stuck 18px down, inside the sheet's padding, and covered the item's first line, its
// description (Aaru, 2026-12-04).

const KEY = 'ascendant-dao:local:0';

test('a phone: the chosen item’s sheet shows its first line below the pinned head', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('phone'), 'the sheet is the phone layout');
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Storage Ring' }).first().click();
  await page.getByRole('group', { name: 'Show the ring as' }).getByRole('button', { name: 'List' }).click();
  await page.locator('.ring-row').first().click();
  const sheet = page.locator('.ring-detail.sheet-open');
  await expect(sheet).toBeVisible();
  const gap = await sheet.evaluate((el) => {
    const head = el.querySelector('.ring-detail-top')!;
    const first = head.nextElementSibling!;
    return first.getBoundingClientRect().top - head.getBoundingClientRect().bottom;
  });
  expect(gap).toBeGreaterThanOrEqual(0);
});
