import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The Three Thousand (roadmap stage 42): the galaxy page opens beside the Dao page, lists every Dao,
// finds one, and says what it takes to light its world. The list is the whole page without WebGL.

const KEY = 'ascendant-dao:local:0';

async function enter(page: Page, edit?: (save: Record<string, any>) => void) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  edit?.(save);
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
  await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item', { hasText: 'The Three Thousand' }).first().click();
  await expect(page.getByRole('heading', { name: 'The Three Thousand' })).toBeVisible();
}

test('every Dao is a world: find one, and see what lights it', async ({ page }) => {
  await enter(page, (save) => {
    save.daos.fire.level = 6;
    save.legacy.universe.epoch = 1;
    delete save.sum;
  });
  await expect(page.getByText(/101 of 3,000 worlds lit · 1 of your own Daos, 100 small/)).toBeVisible();
  await expect(page.getByText('3,000 Daos')).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search the Daos' }).fill('Dao of the Sword');
  await expect(page.getByText('1 Dao', { exact: true })).toBeVisible();
  await page.locator('.galaxy-row', { hasText: 'Dao of the Sword' }).click();
  await expect(page.getByText(/Lights when you reach Dao Seed in it, in any life/)).toBeVisible();
  await page.getByRole('button', { name: 'Back to Sword & Martial Paths' }).click();
  await expect(page.getByText(/of 110 lit/)).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search the Daos' }).fill('');
  await page.getByRole('combobox', { name: 'Lit or not' }).selectOption('lit');
  await expect(page.getByText('101 Daos')).toBeVisible();
});

test('a lit world up close: make its offering, tend it, and send a vent down a valley', async ({ page }) => {
  await enter(page, (save) => {
    save.daos.fire.level = 6;
    save.bank.copper_ore = 50;
    save.spiritStones = Math.max(save.spiritStones ?? 0, 10_000);
    save.legacy.worlds = {};
    if (save.action?.type === 'tendWorld') save.action = null;
    delete save.sum;
  });
  await page.getByRole('searchbox', { name: 'Search the Daos' }).fill('Dao of Fire');
  await page.locator('.galaxy-row', { hasText: 'Dao of Fire' }).click();
  await expect(page.getByText('A volcanic world.')).toBeVisible();
  await expect(page.getByRole('list', { name: 'How far this world has grown' })).toContainText('Seed');
  await page.getByRole('button', { name: 'Make the offering' }).click();
  await page.getByRole('button', { name: 'Tend this world' }).click();
  await expect(page.getByRole('button', { name: 'Stop tending' })).toBeVisible();
  await expect(page.getByText('Redirect the eruptions')).toBeVisible();
  // The vents fill while tending: in a few seconds the fastest has something to send.
  const vent = page.getByRole('button', { name: 'Send vent 3 down a valley' });
  await expect(vent).toBeEnabled({ timeout: 20_000 });
  await vent.click();
  await page.getByRole('button', { name: 'Stop tending' }).click();
  await expect(page.getByRole('button', { name: 'Tend this world' })).toBeVisible();
});

test('a sanctuary made active, and a ship sent from it', async ({ page }) => {
  await enter(page, (save) => {
    save.daos.water.level = 6;
    save.daos.fire.level = 6;
    save.spiritStones = Math.max(save.spiritStones ?? 0, 1_000_000);
    save.legacy.worlds = { water: { stage: 4, progressSec: 0, paid: false, region: 'Water & Oceans' } };
    save.legacy.sanctuaries = [];
    save.legacy.expeditions = [];
    delete save.sum;
  });
  await page.getByRole('searchbox', { name: 'Search the Daos' }).fill('Dao of Water');
  await page.locator('.galaxy-row', { hasText: 'Dao of Water' }).click();
  await expect(page.getByText('A sanctuary at rest')).toBeVisible();
  await page.getByRole('button', { name: 'Make it active' }).click();
  await expect(page.getByText('An active sanctuary')).toBeVisible();
  await expect(page.getByText(/1 of 3 sanctuaries active/).first()).toBeVisible();
  await page.getByRole('combobox', { name: 'Where the ship goes' }).selectOption('fire');
  await page.getByRole('button', { name: 'Send a ship' }).click();
  await expect(page.getByText(/Its ship is out to Flame & Combustion/)).toBeVisible();
});
