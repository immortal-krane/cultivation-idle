import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The last pages of the UI review (2026-12-09): people, your things, the Guide and the Imprint Tree.


const KEY = 'ascendant-dao:local:0';

async function enter(page: Page, edit: (save: Record<string, any>) => void = () => {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  edit(save);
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
test('Cave Abode names the room on each build press and shows its next level beside the price', async ({ page }) => {
  await enter(page, (save) => {
    save.abode.rooms.meditation = 1;
  });
  await go(page, 'Cave Abode');
  const expand = page.getByRole('button', { name: /^Expand to Lv \d+\W+\w/ }).first();
  await expect(expand).toBeAttached();
  const card = page.locator('.card', { has: expand });
  await expect(card.getByText(/^At Lv \d+:$/)).toBeVisible();
  // The rooms come before the pond, the town and the world inside you.
  const rooms = page.locator('.section-title', { hasText: /^Rooms$/ });
  const ageing = page.getByRole('heading', { name: 'Left to change' });
  if (await ageing.count()) expect((await rooms.boundingBox())!.y).toBeLessThan((await ageing.boundingBox())!.y);
});

test('Character keeps where you had scrolled when you come back to it', async ({ page }) => {
  await enter(page);
  await go(page, 'Character');
  const scrollers = () =>
    page.evaluate(() => [document.scrollingElement, document.querySelector('.app'), document.getElementById('main')].map((el) => (el as HTMLElement | null)?.scrollTop ?? 0));
  await page.locator('#main').getByRole('heading').nth(4).scrollIntoViewIfNeeded();
  const before = Math.max(...(await scrollers()));
  expect(before).toBeGreaterThan(100);
  // The menu pressed as a finger would: Playwright's click first scrolls the sticky bar's button
  // "into view", which moves the page and is not something a player does.
  const via = async (name: string) => {
    const menu = page.getByRole('button', { name: 'Open menu' });
    if (await menu.isVisible()) await menu.dispatchEvent('click');
    await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item', { hasText: name }).first().click();
  };
  await via('Storage Ring');
  await via('Character');
  await expect.poll(async () => Math.max(...(await scrollers()))).toBeGreaterThan(before - 40);
});

test('A Guide step opens its page, and the Guide comes back on the same tab', async ({ page }) => {
  await enter(page);
  await go(page, 'Guide');
  const tab = page.getByRole('tab', { name: 'Getting started' });
  await tab.click();
  await page.getByRole('button', { name: 'Open Cultivation', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 }).first()).not.toHaveText('Guide');
  await go(page, 'Guide');
  await expect(page.getByRole('tab', { name: 'Getting started' })).toHaveAttribute('aria-selected', 'true');
});

test('The Imprint Tree walks from a node to the ones it leads to in words', async ({ page }) => {
  await enter(page);
  await go(page, 'Legacy');
  await page.getByRole('tab', { name: /^Spend imprints/ }).click();
  await expect(page.locator('.imprint-node').first()).toBeVisible();
  // On a phone the detail is a sheet a node opens; the nodes move under a pan, so the press is sent to it.
  if (!(await page.locator('.imprint-detail').filter({ hasText: /Leads to|Grows from/ }).first().isVisible())) await page.locator('.imprint-node').nth(1).dispatchEvent('click');
  const words = page.locator('.imprint-detail').filter({ hasText: /Leads to|Grows from/ }).first();
  const said = await words.locator('.text-sm').first().innerText();
  await words.locator('button.link-button').first().click();
  await expect(page.locator('.imprint-detail').first().locator('.text-sm').first()).not.toHaveText(said);
});

test('The Body Road has a way back to Your body', async ({ page }) => {
  await enter(page);
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Qi Cultivation', exact: true }).click();
  await page.getByRole('navigation', { name: 'Cultivation roads' }).getByRole('button', { name: /^Body/ }).click();
  await page.getByRole('tab', { name: 'Body Road' }).click();
  await page.getByRole('button', { name: 'Back to Your body' }).click();
  await expect(page.getByRole('tab', { name: /^Your body/ })).toHaveAttribute('aria-selected', 'true');
});
