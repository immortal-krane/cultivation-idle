import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The medium pages of the UI review (2026-12-09): each leads with what to do next on it.

const KEY = 'ascendant-dao:local:0';

async function enter(page: Page, edit: (save: Record<string, any>) => void = () => {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  edit(save);
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
}

async function go(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name, exact: false }).first().click();
}

const fresh = (save: Record<string, any>) => {
  save.lastUpdate = Date.now();
};

test('Meridians leads with the next gate, and it is not listed twice', async ({ page }) => {
  await enter(page, fresh);
  await go(page, 'Meridians');
  const next = page.getByRole('region', { name: /Your next gate|The gate under assault/ });
  await expect(next).toBeVisible();
  const name = (await next.locator('strong').first().innerText()).trim();
  const y = (await next.boundingBox())!.y;
  expect(y).toBeLessThan((await page.getByRole('heading', { name: 'Minor Acupoints' }).boundingBox())!.y);
  await expect(page.getByText(name, { exact: true })).toHaveCount(1);
});

test('a foe card shows one risk and one reward, the rest in one fold', async ({ page }) => {
  await enter(page, fresh);
  await go(page, 'Combat');
  const card = page.locator('.foe-card').first();
  await expect(card.getByText('Its power against you')).toBeVisible();
  await expect(card.getByText('Its reward')).toBeVisible();
  await expect(card.locator('summary')).toHaveText(['Details: figures, comparison, drops', 'Compare']);
  await expect(card.getByText('Drops', { exact: true })).toBeHidden();
  await card.getByText('Details: figures, comparison, drops').click();
  await expect(card.getByText('Drops', { exact: true })).toBeVisible();
});

test('Dao lists each Dao with an idea ready, and its press opens that Dao', async ({ page }) => {
  await enter(page, fresh);
  await go(page, 'Dao');
  const ready = page.getByRole('region', { name: 'Ready to understand' });
  await expect(ready.getByRole('listitem')).toHaveCount(2);
  await ready.getByRole('button', { name: 'Choose it in the Dao of the Sword' }).click();
  await expect(page.locator('[data-focus="dao:sword"]')).toBeInViewport();
});

test('the treasure vault says what you hold and how many places were never found', async ({ page }) => {
  await enter(page, fresh);
  await go(page, 'Treasures');
  const tally = page.getByRole('region', { name: 'Your collection' });
  await expect(tally).toContainText(/\d+ owned · \d+ attuned · \d+ of \d+ Heavenly places held, \d+ never found/);
  await tally.getByRole('button', { name: /^See the \d+ not found$/ }).click();
  await expect(page.getByRole('tab', { name: 'The Rankings' })).toHaveAttribute('aria-selected', 'true');
});

test('the spirit fields group plots by what they want of you', async ({ page }) => {
  await enter(page, (save) => {
    fresh(save);
    save.farming.plots[0] = { ...save.farming.plots[0], crop: 'spiritRice', growthSec: 0 };
    save.farming.plots[1] = { ...save.farming.plots[1], crop: null, growthSec: 0 };
  });
  await go(page, 'Spirit Farming');
  await expect(page.getByText(/^Growing · \d+$/)).toBeVisible();
  await expect(page.getByText(/^Empty · \d+$/)).toBeVisible();
  const empty = (await page.getByText(/^Empty · \d+$/).boundingBox())!.y;
  expect(empty).toBeLessThan((await page.getByText(/^Growing · \d+$/).boundingBox())!.y);
});

test('a gathering page shows its tool before the veins', async ({ page }) => {
  await enter(page, fresh);
  await go(page, 'Mining');
  const tool = page.getByText(/^Pickaxe: /).first();
  await expect(tool).toBeVisible();
  expect((await tool.boundingBox())!.y).toBeLessThan((await page.locator('details.venue summary').first().boundingBox())!.y);
});
