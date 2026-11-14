import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The two reference pages: the Codex and the Achievements list.
//
// Both were tall stacks of panels whose useful content was the counter at the top of each panel —
// how much of this have I found, how many of these have I earned — with dozens of cards below it
// that you only want when you are looking something up. So the counters are the page now and the
// cards are folded behind them. The Codex went from 10,938px to 1,206px, Achievements from 4,309
// to 708.

const KEY = 'ascendant-dao:local:0';

async function open(page: Page, label: string) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: label, exact: false }).first().click();
}

const height = (page: Page) => page.locator('#main').evaluate((el) => el.scrollHeight);

test.describe('the reference pages', () => {
  test('the Codex is a summary you drill into, not ten thousand pixels of scroll', async ({ page }) => {
    await open(page, 'Codex');
    const h = await height(page);
    expect(h, `the Codex is ${h}px tall`).toBeLessThan(2500);
    // The cards are folded, not gone.
    expect(await page.locator('#main .card').count()).toBeGreaterThan(100);
    await expect(page.locator('#main details')).not.toHaveCount(0);
  });

  test('every Codex group says how much of it you have found', async ({ page }) => {
    await open(page, 'Codex');
    // The groups, not the 'more places' folds inside a recorded item's card.
    const summaries = page.locator('#main details.venue > summary');
    const n = await summaries.count();
    expect(n).toBeGreaterThan(5);
    for (let i = 0; i < n; i++) {
      await expect(summaries.nth(i)).toContainText(/\d+ \/ \d+ recorded/);
    }
  });

  test('opening a Codex group shows what is in it', async ({ page }) => {
    await open(page, 'Codex');
    const first = page.locator('#main details').first();
    await expect(first.locator('.card').first()).toBeHidden();
    await first.locator('summary').click();
    await expect(first.locator('.card').first()).toBeVisible();
  });

  test('Achievements is a scoreboard, with the detail one click away', async ({ page }) => {
    await open(page, 'Achievements');
    const h = await height(page);
    // Opening the incomplete categories was tried first and made it LONGER, because early on
    // every category is incomplete.
    expect(h, `Achievements is ${h}px tall`).toBeLessThan(1600);
    await expect(page.locator('#main details[open]')).toHaveCount(0);
    expect(await page.locator('#main .card').count()).toBeGreaterThan(20);
  });
});
