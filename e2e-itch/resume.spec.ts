import { readStory } from '../e2e/story';
import { expect, test, type FrameLocator, type Page } from '@playwright/test';

// The main menu (roadmap stage 37): the game opens on it every time, Continue says who it opens and
// opens them, Main menu comes back to it without losing anything, and a player who would rather skip
// it can say so in Settings. On itch, a game people open for thirty seconds on a phone, Continue is
// focused so one key carries on.

function game(page: Page): FrameLocator {
  return page.frameLocator('#game');
}

async function makeCharacter(page: Page, g: FrameLocator, name: string) {
  await g.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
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

test.describe('the main menu', () => {
  test('a first-time player begins; a returning one is offered their cultivator by name', async ({ page }) => {
    await page.goto('/');
    const g = game(page);
    await expect(g.getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });
    await expect(g.getByRole('button', { name: 'Begin your journey' })).toBeVisible();
    await makeCharacter(page, g, 'Returning');
    await page.waitForTimeout(2500); // let it autosave

    // Second visit: the menu again, with Continue naming who it opens.
    await page.reload();
    const g2 = game(page);
    await expect(g2.getByRole('navigation', { name: 'Main menu' })).toBeVisible({ timeout: 30_000 });
    await expect(g2.getByText('Returning', { exact: true })).toBeVisible();
    await g2.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(g2.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  });

  test('Main menu puts the game down and Continue picks it up again', async ({ page }) => {
    await page.goto('/');
    const g = game(page);
    await makeCharacter(page, g, 'Leaver');
    await page.waitForTimeout(2500);

    await g.getByRole('button', { name: /Device save|Playing without/ }).first().click();
    await g.getByRole('button', { name: 'Main menu' }).click();
    await expect(g.getByRole('navigation', { name: 'Main menu' })).toBeVisible({ timeout: 30_000 });
    await expect(g.getByText('Leaver', { exact: true })).toBeVisible();

    // The device's saves, from the menu with no game open: the cultivator, a file, and a way in.
    await g.getByRole('button', { name: 'Cultivators & saves' }).click();
    const saves = g.getByRole('dialog');
    await expect(saves.getByText('On this device', { exact: true })).toBeVisible();
    await expect(saves.getByRole('button', { name: 'Save as a file' })).toBeVisible();
    await expect(saves.getByLabel('Paste a save')).toBeVisible();
    await saves.getByLabel('Paste a save').fill('not a save');
    await expect(saves.getByRole('alert')).toContainText('not a save');
    await saves.getByRole('button', { name: 'Close' }).click();

    await g.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(g.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  });

  test('a player with no cultivator yet is offered a beginning, not a save', async ({ page }) => {
    await page.goto('/');
    const g = game(page);
    await expect(g.getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });
    await g.getByRole('button', { name: 'Begin your journey' }).click();
    await expect(g.getByRole('heading', { name: 'Who Are You?' })).toBeVisible({ timeout: 30_000 });

    await page.reload();
    const g2 = game(page);
    // No character was ever created, so there is nothing to continue.
    await expect(g2.getByRole('button', { name: 'Begin your journey' })).toBeVisible({ timeout: 30_000 });
  });

  test('a player who asked to skip the menu goes straight in', async ({ page }) => {
    await page.goto('/');
    const g = game(page);
    await makeCharacter(page, g, 'Hasty');
    await page.waitForTimeout(2500);
    await g.getByRole('button', { name: /Device save|Playing without/ }).first().click();
    await g.getByRole('button', { name: 'Main menu' }).click();
    await g.getByRole('button', { name: 'Settings' }).click();
    await g.getByRole('dialog').getByText('Open straight into the game').click();
    await g.getByRole('dialog').getByRole('button', { name: /close/i }).first().click();

    await page.reload();
    await expect(game(page).getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  });
});
