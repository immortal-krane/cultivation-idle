import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// What cannot be taken back asks first and names what it touches (the UI review of 2026-12-09).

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

test('feeding one treasure to another asks first, names both, and cancelling keeps both', async ({ page }) => {
  // The fixture attunes all three, which protects them; free them so one can be fed.
  await enter(page, (save) => {
    save.treasures.attuned = save.treasures.attuned.map(() => null);
  });
  await go(page, 'Treasures');
  // Unattuned, they wait folded under the Heavenly Ranking; open the group, then the flame's details.
  await page.locator('summary', { hasText: 'The Heavenly Ranking' }).click();
  const flameRow = page.locator('details.section-fold .spread').filter({ hasText: 'Six Paths Reincarnation Flame' }).first();
  await flameRow.getByRole('button', { name: 'Details' }).click();
  const eater = page.locator('section.card').filter({ hasText: 'Six Paths Reincarnation Flame' }).filter({ has: page.getByRole('button', { name: 'Devour another treasure' }) });
  await eater.getByRole('button', { name: 'Devour another treasure' }).click();
  // Choosing food replaces the card's buttons, so the meal's row is found by its own tick box.
  const row = page.locator('div.row').filter({ has: page.getByRole('checkbox', { name: 'Tick Nine Serene Wind Flame' }) }).filter({ has: page.getByRole('button', { name: 'Feed now' }) });
  await row.getByRole('button', { name: 'Feed now' }).click();

  const ask = page.getByRole('dialog', { name: 'Feed the Nine Serene Wind Flame' });
  await expect(ask).toContainText('Feed your Nine Serene Wind Flame to your Six Paths Reincarnation Flame?');
  await expect(ask).toContainText('gone for good');
  await ask.getByRole('button', { name: 'Cancel' }).click();
  await expect(ask).toBeHidden();
  // Nothing was eaten: the meal is still offered, and focus is back on the button that asked.
  await expect(row.getByRole('button', { name: 'Feed now' })).toBeFocused();
});

test('digging up a growing crop asks first and names the plot and crop', async ({ page }) => {
  await enter(page, (save) => {
    // Saved a moment ago, so no time away ripens the crop before the page opens.
    save.lastUpdate = Date.now();
    save.farming.auto = false;
    save.farming.plots[0] = { crop: 'spiritRice', growthSec: 0, fertilized: false };
  });
  await go(page, 'Spirit Farming');
  const plot = page.locator('.card').filter({ hasText: 'Spirit Rice' }).filter({ has: page.getByRole('button', { name: 'Clear' }) }).first();
  await plot.getByRole('button', { name: 'Clear' }).click();
  const ask = page.getByRole('dialog', { name: 'Dig it up' });
  await expect(ask).toContainText('Dig up the Spirit Rice growing in Plot 1');
  await expect(ask).toContainText('The seed is lost.');
  await ask.getByRole('button', { name: 'Cancel' }).click();
  await expect(plot).toContainText('Spirit Rice');
});

test('with two Gu in the aperture, releasing asks about exactly one, and cancelling keeps both', async ({ page }) => {
  await enter(page, (save) => {
    save.lastUpdate = Date.now();
  });
  await go(page, 'Gu Cultivation');
  // Each resident's press names it (the UI review, 2026-12-09), so no two read the same.
  await expect(page.getByRole('button', { name: 'Release the Moonlight Gu' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Release the Ironskin Gu' })).toBeVisible();
  await page.getByRole('button', { name: 'Release the Moonlight Gu' }).click();
  const ask = page.getByRole('dialog', { name: 'Release it' });
  await expect(ask).toContainText('Release the Moonlight Gu?');
  await expect(ask).not.toContainText('Ironskin');
  await ask.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('button', { name: 'Release the Moonlight Gu' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Release the Ironskin Gu' })).toBeVisible();
});

test('each seclusion term has its own press, and its question names the same term', async ({ page }) => {
  await enter(page, (save) => {
    save.lastUpdate = Date.now();
  });
  await go(page, 'Seclusion');
  const presses = page.getByRole('button', { name: /^Enter seclusion for / });
  // The page is a download of its own (ui/lazyPart.tsx): wait for it before counting.
  await expect(presses.first()).toBeVisible({ timeout: 30_000 });
  const n = await presses.count();
  expect(n).toBeGreaterThan(0);
  const names = await presses.allInnerTexts();
  expect(new Set(names).size, 'no two terms share a press').toBe(n);
  await presses.first().click();
  const span = names[0].replace('Enter seclusion for ', '');
  const ask = page.getByRole('dialog', { name: 'Seal the door' });
  if (span.endsWith('days')) await expect(ask).toContainText(`Seal the door for ${span}`);
  await ask.getByRole('button', { name: 'Cancel' }).click();
  await expect(presses.first()).toBeFocused();
});

// The UI review (2026-12-09): founding lists every need at once, with the way to the missing one.
test('founding a clan lists each need, what you have, and the way to what you lack', async ({ page }) => {
  await enter(page, (save) => {
    save.lastUpdate = Date.now();
    save.spiritStones = 0;
  });
  await go(page, 'Clan');
  const needs = page.getByRole('list', { name: 'What founding a clan needs' });
  await expect(needs.getByRole('listitem')).toHaveCount(3);
  await expect(needs.getByRole('listitem').filter({ hasText: 'A child of your blood' })).toContainText('Need');
  await expect(needs.getByRole('listitem').filter({ hasText: 'spirit stones' })).toContainText('Need');
  await expect(needs.getByRole('listitem').filter({ hasText: 'A town for its seat' })).toContainText('Have');
  await needs.getByRole('button', { name: 'Find a Dao companion' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Compan/);
});
