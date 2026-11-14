import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// A martial path holding a weapon it cannot use. This was reported as "the martial arts for quan
// cultivation aren't casting", and it was worse than that: the whole belt was silently skipped
// while the combat screen reported every technique as "Ready". The engine rule is now narrower —
// only the weapon ARTS refuse — and, whatever the rule, the game has to say so on screen.

const KEY = 'ascendant-dao:local:0';

/** The advanced cultivator from the page walker, switched to Quan and handed a sword. */
function quanHoldingASword(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.player.activePath = 'quan';
  save.equipment.weapon = 'iron_sword';
  save.paths.quan = { xp: 5_000_000 };
  const belt = ['ironFist', 'art_cannon_fist', 'bronzeSkin', 'art_iron_mountain'];
  for (const id of belt) {
    if (!save.player.learnedTechniques.includes(id)) save.player.learnedTechniques.push(id);
  }
  save.player.loadout = [...belt];
  save.player.loadouts.quan = [...belt];
  return JSON.stringify(save);
}

async function enter(page: Page, save: string) {
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  // The seeded save has been away a long while, so "While you were in seclusion…" opens over
  // everything. It appears a tick after the game does, so this waits for it rather than racing it.
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) {
    await away.getByRole('button', { name: 'Close' }).click();
    await expect(away).toBeHidden();
  }
}

async function openPage(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name, exact: false }).first().click();
}

test.describe('holding the wrong weapon', () => {
  test('the game says so, on every screen where it matters', async ({ page }) => {
    await enter(page, quanHoldingASword());

    await openPage(page, 'Techniques');
    const warning = page.getByText('Wrong weapon for your path');
    await expect(warning).toBeVisible();
    // It has to name both sides, or it is just a scolding.
    await expect(page.getByText('Cold Iron Sword')).toBeVisible();
    await expect(page.getByText(/fists, or gauntlets/)).toBeVisible();

    await openPage(page, 'Combat');
    await expect(page.getByText('Wrong weapon for your path')).toBeVisible();

    // And on the page where the weapon is actually changed, which is where a player goes to fix it.
    await openPage(page, 'Storage Ring');
    await expect(page.getByText('Wrong weapon for your path')).toBeVisible();
  });

  test('a blocked art never claims to be Ready', async ({ page }) => {
    await enter(page, quanHoldingASword());
    await openPage(page, 'Combat');
    // Start a fight so the loadout strip is on screen.
    await page.getByRole('button', { name: /Spirit Rabbit|Grey Wolf|Fight/ }).first().click();

    const cannonFist = page.locator('.card', { hasText: 'Cannon Fist' }).first();
    await expect(cannonFist).toContainText('Wrong weapon');
    // The path's own technique is not a weapon form and still runs, so it must not be labelled.
    const ironFist = page.locator('.card', { hasText: 'Iron Fist of the Mountain' }).first();
    await expect(ironFist).not.toContainText('Wrong weapon');
  });
});
