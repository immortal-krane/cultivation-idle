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
    // The cards are folded, not gone. A closed group holds none now (they are made when it is opened,
    // a page at a time: 1,994 of them cost two seconds to show twelve headings), so the groups must
    // still account for every entry, and opening one must show its cards.
    const groups = page.locator('#main details.venue');
    await expect(groups).not.toHaveCount(0);
    await expect(page.locator('#main .card'), 'a closed group drew its cards anyway').toHaveCount(0);
    const totals = (await groups.locator('> summary').allInnerTexts()).map((t) => Number(t.match(/\/ (\d+) recorded/)?.[1] ?? 0));
    expect(totals.reduce((a, b) => a + b, 0), 'entries disappeared rather than folding').toBeGreaterThan(100);
    // The biggest group, opened: a page of it, and the way to the rest.
    const big = totals.indexOf(Math.max(...totals));
    await groups.nth(big).locator('> summary').click();
    const cards = groups.nth(big).locator('.grid > .card');
    await expect(cards).toHaveCount(Math.min(60, totals[big]));
    if (totals[big] > 60) {
      await groups.nth(big).getByRole('button', { name: /^Show \d+ more/ }).click();
      await expect(cards).toHaveCount(Math.min(120, totals[big]));
    }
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

  // The UI review (2026-12-09): the earned deeds can be left out, leaving what is still to earn, and
  // each category's count stays as it was.
  test('Achievements can show only the deeds still to earn', async ({ page }) => {
    await open(page, 'Achievements');
    const first = page.locator('#main details').first();
    const count = await first.locator('summary').innerText();
    await first.locator('summary').click();
    const all = await first.locator('.card').count();
    const earned = await first.locator('.card.active').count();
    await page.getByLabel('Show only the deeds still to earn').check();
    await expect(first.locator('.card')).toHaveCount(all - earned);
    await expect(first.locator('.card.active')).toHaveCount(0);
    expect(await first.locator('summary').innerText()).toBe(count);
    await page.getByLabel('Show only the deeds still to earn').uncheck();
    await expect(first.locator('.card')).toHaveCount(all);
  });
});
