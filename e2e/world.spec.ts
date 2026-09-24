import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// Cities and towns. Four sidebar entries — the map, the auction hall, world events and the almanac
// — became one page with a settlement on the front of it, and the auction hall stopped following
// the player into the swamp.
//
// The things worth guarding are the ones a refactor breaks silently: a venue that is no longer
// reachable, and a rule the engine enforces that the screen never mentions, so the player presses
// a button and nothing happens for no stated reason.

const KEY = 'ascendant-dao:local:0';

function saveIn(regionId: string, stones = 5_000_000): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.map = { ...save.map, regionId, travellingTo: null };
  if (!save.map.visited.includes(regionId)) save.map.visited.push(regionId);
  save.spiritStones = stones;
  save.action = null;
  return JSON.stringify(save);
}

async function openWorld(page: Page, save: string) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: 'Play on this device' });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'The World' }).first().click();
}

/** Load a save, open the Storage Ring, and select the first thing in it. */
async function openStorage(page: Page, save: string) {
  await openWorld(page, save);
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Storage Ring' }).first().click();
  await page.locator('.bank-slot').first().click();
}

test.describe('cities and towns', () => {
  test('one sidebar entry now stands where four did', async ({ page }) => {
    await openWorld(page, saveIn('azureFoothills'));
    const nav = page.getByRole('navigation', { name: 'Sections' });
    await expect(nav.getByRole('button', { name: 'The World' })).toBeVisible();
    for (const gone of ['The Region', 'Auction House', 'World Events', 'Almanac']) {
      await expect(nav.getByRole('button', { name: gone, exact: true }), `${gone} is still its own page`).toHaveCount(0);
    }
    // And everything those four did is still here, as tabs.
    for (const tab of ['Travel', 'Events', 'Almanac']) {
      await expect(page.getByRole('tab', { name: tab, exact: false })).toBeVisible();
    }
  });

  test('the town you are standing in opens first, with its venues in it', async ({ page }) => {
    await openWorld(page, saveIn('azureFoothills'));

    await expect(page.getByRole('heading', { name: 'The World' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cloudrest Town' })).toBeVisible();
    await expect(page.getByText('🏮 Market')).toBeVisible();
    await expect(page.getByText('🍜 Restaurant')).toBeVisible();
    await expect(page.getByText('🍵 Teahouse')).toBeVisible();
  });

  test('buying takes stones and hands over goods, on screen', async ({ page }) => {
    await openWorld(page, saveIn('azureFoothills'));

    // Every fold in the game arrives closed now, the market included, so the shelves have to be
    // opened before there is anything to buy from.
    await page.getByText('🏮 Market').click();
    const search = page.getByRole('searchbox');
    await search.fill('Minor Healing Pill');
    const row = page.locator('.stall-row').filter({ hasText: 'Minor Healing Pill' }).first();
    await expect(row).toBeVisible();

    const before = await page.getByText(/[\d,]+ spirit stones/).first().innerText();
    await row.getByRole('button', { name: /^Buy 1 / }).click();
    await expect(page.getByText(/[\d,]+ spirit stones/).first()).not.toHaveText(before);
  });

  test('a village serves a shorter menu than a city, and brews no city tea', async ({ page }) => {
    await openWorld(page, saveIn('venomJungle'));
    await expect(page.getByRole('heading', { name: 'Nineleaf Camp' })).toBeVisible();
    // Nineleaf has a market and a kitchen. It has no teahouse and no auctioneer.
    await expect(page.getByText('🍵 Teahouse')).toHaveCount(0);
    await expect(page.getByText('No auction hall in Nineleaf Camp')).toBeVisible();
  });

  test('the wilderness says it is empty instead of showing shut doors', async ({ page }) => {
    await openWorld(page, saveIn('soulValley'));
    await expect(page.getByRole('heading', { name: 'Nobody lives here' })).toBeVisible();
    await expect(page.getByText('🏮 Market')).toHaveCount(0);
  });

  test('the auction hall says where it is, rather than refusing a bid without a reason', async ({ page }) => {
    await openWorld(page, saveIn('soulValley'));
    await page.getByRole('tab', { name: /^Auction/ }).click();

    await expect(page.getByRole('heading', { name: 'You are not in the hall' })).toBeVisible();
    await expect(page.getByText(/nearest market is a journey away/i)).toBeVisible();
  });

  test('a cultivator standing in a town with a hall is told no such thing', async ({ page }) => {
    await openWorld(page, saveIn('azureFoothills'));
    await page.getByRole('tab', { name: /^Auction/ }).click();
    await expect(page.getByRole('heading', { name: 'You are not in the hall' })).toHaveCount(0);
  });

  test('the storage ring sells to a market, when you are standing in one', async ({ page }) => {
    await openStorage(page, saveIn('azureFoothills'));
    await expect(page.getByRole('button', { name: 'Sell 1' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sell all' })).toBeVisible();
  });

  test('and out in the wild it gives the reason instead of a button that does nothing', async ({ page }) => {
    await openStorage(page, saveIn('soulValley'));
    await expect(page.getByRole('button', { name: 'Sell 1' })).toHaveCount(0);
    await expect(page.getByText('Goods change hands over a counter.')).toBeVisible();
  });

  test('the travel tab still walks you somewhere', async ({ page }) => {
    await openWorld(page, saveIn('azureFoothills'));
    await page.getByRole('tab', { name: 'Travel' }).click();
    await expect(page.getByText('Where you could go')).toBeVisible();
    await expect(page.getByRole('button', { name: /^Travel \(\d+ days\)/ }).first()).toBeVisible();
  });
});
