import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// Gear for every rank above Core Formation, and the recipes that consume the materials which used
// to drop from a hundred and forty-eight monsters and feed nothing.
//
// The numbers up here are enormous — a Void-Forged Sword adds thirty million attack — so what this
// suite is actually for is the part unit tests cannot see: that a modifier of that size still
// renders as a readable line rather than as a wall of digits or a NaN.

const KEY = 'ascendant-dao:local:0';

function trueImmortal(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.player.realm = 11;
  save.player.stage = 4;
  save.player.activePath = 'jian';
  save.action = null;
  // The materials for the band, and one of each finished piece to look at.
  Object.assign(save.bank, { void_iron: 200, beast_core_5: 200, hg_11_jian: 1, hg_11_robe: 1, hg_11_charm: 1 });
  save.equipment = { weapon: 'hg_11_jian', robe: 'hg_11_robe', treasure: 'hg_11_charm' };
  save.skills.forging = { xp: 20_000_000, comprehension: {} };
  return JSON.stringify(save);
}

async function open(page: Page, save: string, nav: string) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: nav }).first().click();
}

test.describe('the ranks above Core Formation have something to make', () => {
  test('the forge offers every band, and names what it eats', async ({ page }) => {
    await open(page, trueImmortal(), 'Artifact Forging');
    // The page is a download of its own (ui/lazyPart.tsx): its bands must be here before they are opened.
    await expect(page.locator('#main details').first()).toBeAttached({ timeout: 30_000 });

    // Recipes fold into level bands now, so open every one before looking: the claim is that the
    // forge OFFERS all eight tiers, not that all eight are on screen at once.
    await page.locator('#main details').evaluateAll((els) => {
      for (const el of els) (el as HTMLDetailsElement).open = true;
    });
    // A band shows its recipes a page at a time now: ask for the rest of each, as a player would.
    const more = page.locator('#main details').getByRole('button', { name: /^Show \d+ more/ });
    while (await more.count()) await more.first().click();

    // The whole line, mortal tiers included: these are the ranks that used to wear a realm-3 sword.
    const line = [
      'Soulforged Sword', 'Voidtouched Sword', 'Ascendant Sword',
      'Jade Immortal Sword', 'Void-Forged Sword', 'Dao-Marked Sword', 'Ageless Sword', 'Origin Sword',
    ];
    // On the recipe cards: the work queue's list of recipes names them too, inside a closed menu.
    const cards = page.locator('#main .card');
    for (const tier of line) {
      await expect(cards.getByText(tier, { exact: false }).first()).toBeVisible();
    }
    // The material that had no consumer is now named on a recipe card.
    await expect(cards.getByText('Void Iron', { exact: false }).first()).toBeVisible();
  });

  test('a piece of it reads as a line, not as a wall of digits', async ({ page }) => {
    await open(page, trueImmortal(), 'Storage Ring');
    // What you wear is a one-line summary now (2026-11-25); its stats are a press away.
    await page.locator('.ring-worn-summary').click();

    // Equipped, at the top of the page, where the modifiers are listed.
    await expect(page.getByText('Void-Forged Sword').first()).toBeVisible();
    await expect(page.getByText('Void-Forged Robe').first()).toBeVisible();

    // Whatever it says, it must be a number: an undefined or a NaN reaching this line is exactly
    // the failure that a ratio-based unit test cannot see.
    const attack = await page.getByText(/^\+[\d.,]+[KMBT]? Attack$/).first().innerText();
    expect(attack).toMatch(/^\+[\d.,]+[KMBT]? Attack$/);
    await expect(page.getByText(/NaN|undefined|Infinity/)).toHaveCount(0);
  });

  test('the charm gives percentages, which do not rot as the ranks climb', async ({ page }) => {
    await open(page, trueImmortal(), 'Storage Ring');
    await page.locator('.ring-worn-summary').click();
    await expect(page.getByText(/\+\d+% Cultivation speed/).first()).toBeVisible();
  });
});
