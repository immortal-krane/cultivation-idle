import { readStory } from '../e2e/story';
import { expect, test, type FrameLocator, type Page } from '@playwright/test';

// The title screen is shown once and then remembered. On itch this matters more than anywhere
// else: it is a game people open for thirty seconds on a phone, and a menu between them and a save
// they already have is friction with nothing on the other side of it.
//
// Four cases, all of them easy to get wrong, and three of them only visible on a second load.

function game(page: Page): FrameLocator {
  return page.frameLocator('#game');
}

async function makeCharacter(page: Page, g: FrameLocator, name: string) {
  await g.getByRole('button', { name: 'Play on this device' }).click();
  await expect(g.getByRole('heading', { name: 'Who Are You?' })).toBeVisible({ timeout: 30_000 });

  // The story's opening first, then the detail question and the creation tour (src/ui/Guidance.tsx).
  await readStory(page, g);
  await g.getByRole('button', { name: /^Continue with/ }).click();
  await g.getByRole('button', { name: 'Skip the tour' }).click();
  await g.getByRole('button', { name: /Male/ }).click();
  await g.getByText('Azure Wood Scripture').first().click();
  await g.getByText('Jian Cultivation').first().click();
  await g.getByLabel('Your name').fill(name);
  await g.getByRole('button', { name: 'Begin cultivating' }).click();
  await expect(g.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  // The origin's opening comes up over the game the moment it begins.
  await readStory(page, g);
}

test.describe('the title is shown once', () => {
  test('a first-time player meets the menu; a returning one goes straight to their cultivator', async ({ page }) => {
    await page.goto('/');
    const g = game(page);

    // First visit: the title, because nothing has happened yet and there is nothing to return to.
    await expect(g.getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });
    await makeCharacter(page, g, 'Returning');
    await page.waitForTimeout(2500); // let it autosave

    // Second visit: no menu, no card, no click. Straight in.
    await page.reload();
    const g2 = game(page);
    await expect(g2.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    await expect(g2.getByRole('button', { name: 'Play on this device' })).toBeHidden();
  });

  test('leaving the game brings the menu back, because that is what leaving means', async ({ page }) => {
    await page.goto('/');
    const g = game(page);
    await makeCharacter(page, g, 'Leaver');
    await page.waitForTimeout(2500);

    // "Leave game" is the local-mode wording of sign out, in the chip at the top right.
    await g.getByRole('button', { name: /Device save|Playing without/ }).first().click();
    await g.getByRole('button', { name: 'Leave game' }).click();
    await expect(g.getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });

    // And it stays gone on the next load, until they walk through it again.
    await page.reload();
    await expect(game(page).getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });
  });

  test('a player who has seen the menu but has no cultivator still gets the menu', async ({ page }) => {
    // Walking through the door and then never making anyone must not strand a first-time player on
    // a screen that assumes they have a save.
    await page.goto('/');
    const g = game(page);
    await expect(g.getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });
    await g.getByRole('button', { name: 'Play on this device' }).click();
    await expect(g.getByRole('heading', { name: 'Who Are You?' })).toBeVisible({ timeout: 30_000 });

    await page.reload();
    const g2 = game(page);
    // No character was ever created, so there is nothing to resume into.
    await expect(g2.getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });
  });
});
