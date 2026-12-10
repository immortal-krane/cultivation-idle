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

    // Send the cheap array down; the expensive one it was starving moves up. The press names the
    // technique and where it goes, and the move is said once (the UI review, 2026-12-09).
    const down = page.getByRole('button', { name: 'Move Trapping Array down to slot 2' });
    await down.focus();
    await page.keyboard.press('Enter');
    await expect(slot1).toHaveValue('swordQiArray');
    await expect(page.getByLabel('Technique slot 2')).toHaveValue('trappingArray');
    await expect(page.getByRole('status').filter({ hasText: 'Trapping Array moved to slot 2' })).toContainText('Sword Qi Array is now slot 1.');
    // The keyboard stays with the Trapping Array, now in slot 2.
    await expect(page.getByRole('button', { name: 'Move Trapping Array down to slot 3' })).toBeFocused();

    // Slot 1 cannot move up — there is nothing above it — so that button is correctly disabled.
    await expect(page.getByRole('button', { name: 'Move Sword Qi Array up: it is cast first' })).toBeDisabled();

    // Bring it back the way it went, and the move says it is cast first.
    await page.getByRole('button', { name: 'Move Trapping Array up to slot 1' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Trapping Array moved to slot 1, cast first.' })).toBeAttached();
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

// Roadmap stage 52: an art set against what a slot holds, on its own card so the list stays put,
// and an art you do not know leading to where its scroll is found, with the way back.
test.describe('arts against the belt, and where they are taught', () => {
  test('a full belt compares an art with a slot of your choice and puts it there', async ({ page }) => {
    const save = JSON.parse(starvedFormation());
    await openTechniques(page, JSON.stringify(save));
    // Pinned by its own id: the button's name changes once it is pressed.
    const key = await page.locator('[data-focus^="art:"]', { has: page.getByRole('button', { name: /^Compare with your belt\W+\w/ }) }).first().getAttribute('data-focus');
    const card = page.locator(`[data-focus="${key}"]`).first();
    await card.getByRole('button', { name: /^Compare with your belt\W+\w/ }).click();
    const against = card.getByLabel(/^Compare .* with a belt slot$/);
    await expect(against).toBeVisible();
    await against.selectOption('2');
    await expect(card.getByText(/^Cooldown: /)).toBeVisible();
    const id = key!.slice('art:'.length);
    await card.getByRole('button', { name: 'Put it in slot 3' }).click();
    await expect(page.getByLabel('Technique slot 3')).toHaveValue(id);
  });

  test('an art you do not know goes to where its scroll is found, and Back finds its card again', async ({ page }) => {
    await openTechniques(page, starvedFormation());
    await page.getByRole('tab', { name: 'Paths and arts' }).click();
    await page.getByLabel('Path', { exact: true }).selectOption('all');
    await page.getByLabel('Show', { exact: true }).selectOption('now');
    const folds = page.locator('details.art-fold > summary');
    const card = page.locator('.card.locked').filter({ has: page.getByRole('button', { name: /^Go: / }) }).first();
    for (let i = 0; i < (await folds.count()) && !(await card.isVisible().catch(() => false)); i++) await folds.nth(i).click();
    const key = (await card.getAttribute('data-focus'))!;
    await card.getByRole('button', { name: /^Go: / }).click();
    const back = page.getByRole('button', { name: 'Back to your martial arts' });
    await expect(back).toBeVisible();
    await back.click();
    await expect(page.locator(`[data-focus="${key}"]`)).toBeVisible();
  });
});

// The Report Bug button ("Between the stages" on the roadmap): from the sidebar on any page, a note to
// read over and copy, naming the page it was opened on.
test('Report a bug opens from the sidebar with the page filled in and what you write', async ({ page }) => {
  await openTechniques(page, starvedFormation());
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Report a bug' }).click();
  const dialog = page.getByRole('dialog', { name: 'Report a bug' });
  await dialog.getByLabel('What happened').fill('the belt emptied');
  const report = dialog.getByLabel('The report');
  await expect(report).toContainText('Page: techniques');
  await expect(report).toContainText('What happened: the belt emptied');
  await expect(dialog.getByRole('button', { name: 'Copy the report' })).toBeVisible();
});
