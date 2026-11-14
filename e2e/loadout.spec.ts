import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The belt casts in slot order, so an earlier slot gets first call on the path's resource and can
// leave a later one permanently unable to afford itself. Formation's level-34 array and Soul's
// finisher both spent the game never firing because of it, and it took a fight simulation to find:
// nothing on screen said a word, and the combat page cheerfully reported them as "Ready".
//
// The page now does the arithmetic. These are the three things it has to get right.

const KEY = 'ascendant-dao:local:0';

/** The advanced cultivator from the page walker, set to Formation with all four arrays belted. */
function starvedFormation(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.player.activePath = 'formation';
  save.paths.formation = { xp: 5_000_000 };
  const belt = ['trappingArray', 'swordQiArray', 'heavenLockingArray', 'myriadKillingArray'];
  for (const id of belt) if (!save.player.learnedTechniques.includes(id)) save.player.learnedTechniques.push(id);
  save.player.loadout = [...belt];
  save.player.loadouts.formation = [...belt];
  return JSON.stringify(save);
}

async function openTechniques(page: Page, save: string) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Techniques' }).first().click();
}

test.describe('the belt says what it costs', () => {
  test('a belt that spends more than the path earns says so, and names the slot that pays', async ({ page }) => {
    await openTechniques(page, starvedFormation());

    // The ledger, in words a player can act on rather than a number they must interpret.
    await expect(page.getByText('What this belt costs')).toBeVisible();
    await expect(page.getByText(/spent \/ .* earned per minute/).first()).toBeVisible();

    // And the specific slot that goes hungry — the fourth, because the three above it drink the lot.
    // Scoped to the card: a bare text match also picks up every ancestor that contains the string.
    const starved = page.locator('.slot-starved');
    await expect(starved).toHaveCount(1);
    await expect(starved).toContainText('Move it up');
    await expect(starved.getByLabel(/Technique slot/)).toHaveValue('myriadKillingArray');
  });

  test('the order can be changed from the keyboard, because order is the decision', async ({ page }) => {
    await openTechniques(page, starvedFormation());
    const slot1 = page.getByLabel('Technique slot 1');
    await expect(slot1).toHaveValue('trappingArray');

    // Send the cheap array down; the expensive one it was starving moves up.
    await page.getByRole('button', { name: 'Move slot 1 later' }).click();
    await expect(slot1).toHaveValue('swordQiArray');
    await expect(page.getByLabel('Technique slot 2')).toHaveValue('trappingArray');

    // Slot 1 cannot move up — there is nothing above it — so that button is correctly disabled.
    await expect(page.getByRole('button', { name: 'Move slot 1 earlier' })).toBeDisabled();

    // Bring it back the way it went.
    await page.getByRole('button', { name: 'Move slot 2 earlier' }).click();
    await expect(slot1).toHaveValue('trappingArray');
  });

  test('a technique can be belted from the list without hunting through a dropdown', async ({ page }) => {
    const save = JSON.parse(starvedFormation());
    save.player.loadout = ['trappingArray', null, null, null];
    save.player.loadouts.formation = [...save.player.loadout];
    await openTechniques(page, JSON.stringify(save));

    // Opening the save hands over the arts it had already earned, and they take the empty slots,
    // so clear one to belt into.
    await page.getByLabel('Technique slot 2').selectOption('');
    await expect(page.getByLabel('Technique slot 2')).toHaveValue('');
    await page.getByRole('button', { name: 'Belt it' }).first().click();
    await expect(page.getByLabel('Technique slot 2')).not.toHaveValue('');
  });
});
