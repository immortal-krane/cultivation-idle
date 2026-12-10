import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The larger pages of the UI review (2026-12-09): a selection that holds, a spot you come back to,
// two clocks told apart, and ending a life kept apart from spending.

const KEY = 'ascendant-dao:local:0';

async function enter(page: Page) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeAttached({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
}

async function go(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item', { hasText: name }).first().click();
}

test('the Almanac tells the world clock from the real one', async ({ page }) => {
  await enter(page);
  await go(page, 'Character');
  await page.getByRole('tab', { name: 'Almanac' }).click();
  await expect(page.getByText('World time · a day passes every 4 minutes')).toBeVisible();
  // On the player's own clock (the Foundations audit, 8 Dec 2026).
  await expect(page.getByText(/^Real time · resets at .+ your time, in /)).toBeVisible();
});

test('the Codex keeps its search when you come back to it', async ({ page }) => {
  await enter(page);
  await go(page, 'Codex');
  await page.getByRole('searchbox', { name: "Search the codex's items" }).fill('qi');
  await go(page, 'Character');
  await go(page, 'Codex');
  await expect(page.getByRole('searchbox', { name: "Search the codex's items" })).toHaveValue('qi');
});

test('the World map and its place list share one chosen place', async ({ page }) => {
  await enter(page);
  await go(page, 'The World');
  const list = page.locator('details', { has: page.getByText('Places on this map', { exact: true }) });
  await list.locator('summary').click();
  await list.getByRole('button', { name: /^Azure/ }).click();
  const sheet = page.getByRole('dialog');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: /close/i }).first().click();
  await expect(list.getByRole('button', { name: /^Azure/ })).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('.wm-place.selected')).toHaveCount(1);
  await expect(page.locator('.wm-place.selected button').first()).toHaveAttribute('aria-current', 'true');
});

test('Legacy keeps ending a life apart from spending imprints', async ({ page }) => {
  await enter(page);
  await go(page, 'Legacy');
  await expect(page.getByRole('tab', { name: 'This life', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: 'Reincarnate Now' })).toHaveCount(0);
  await page.getByRole('tab', { name: /^Spend imprints/ }).click();
  await expect(page.locator('.imprint-node').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Reincarnate Now' })).toHaveCount(0);
  await page.getByRole('tab', { name: 'End this life' }).click();
  await expect(page.getByRole('heading', { name: 'Reincarnate Now' })).toBeVisible();
});

test('a world picked in the list is marked there and opened above', async ({ page }) => {
  await enter(page);
  await go(page, 'The Three Thousand');
  const row = page.locator('button.galaxy-row').first();
  const name = (await row.locator('.galaxy-row-name strong, .galaxy-row-name').first().evaluate((el) => el.firstChild?.textContent ?? '')).trim();
  await row.click();
  await expect(row).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('button.galaxy-row[aria-current="true"]')).toHaveCount(1);
  await expect(page.getByRole('navigation', { name: 'Where you are in the galaxy' })).toContainText(name);
});
