import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { MERCHANTS } from '../src/data/merchants';
import { SETTLEMENT_BY_REGION } from '../src/data/settlements';
import { merchantWhere } from '../src/engine/systems/merchants';

// Travelling merchants (data/merchants.ts): where they are, from the World page; buying from one in
// the market of the town they are in. The timetable and the stock are unit tests.

test('a merchant in town lays out goods in its market, and a lot bought is gone', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  save.action = null;
  save.spiritStones = 1e12;
  save.map.travellingTo = null;
  const town = SETTLEMENT_BY_REGION[save.map.regionId];
  // Wind the world's clock to a day when somebody is trading in the town where the save stands.
  const merchant = MERCHANTS[0];
  let sec = save.time.worldSec;
  for (let i = 0; i < 200 && !(merchantWhere({ time: { worldSec: sec } } as never, merchant).here && merchantWhere({ time: { worldSec: sec } } as never, merchant).town.id === town.id); i++) sec += 240;
  save.time.worldSec = sec + 5;
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['ascendant-dao:local:0', JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  const nav = page.getByRole('navigation', { name: 'Sections' });
  await expect(nav).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: /Close|Continue/ }).first().click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await nav.getByRole('button', { name: 'The World' }).first().click();

  await page.getByRole('button', { name: 'Travelling merchants' }).click();
  const rounds = page.getByRole('dialog', { name: 'Travelling merchants' });
  await expect(rounds).toContainText(`${merchant.name}, ${merchant.title}`);
  await expect(rounds).toContainText(`in ${town.name} for`);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: new RegExp(town.name) }).first().click();
  await page.getByRole('tab', { name: 'Market' }).click();
  const stall = page.getByRole('region', { name: `${merchant.name}, ${merchant.title}` });
  await expect(stall).toBeVisible();
  const buy = stall.getByRole('button', { name: /^Buy · / }).first();
  const before = await stall.getByRole('button', { name: /^Buy · / }).count();
  await buy.click();
  await expect(stall.getByText('Yours')).toBeVisible();
  await expect(stall.getByRole('button', { name: /^Buy · / })).toHaveCount(before - 1);
});
