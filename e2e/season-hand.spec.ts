import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// In a season what you do by hand counts the same for everyone (src/data/rankedStart.ts, SEASON_HAND).
// The rule is the engine's (src/engine/seasonFair.test.ts); these check no screen promises otherwise.

const KEY = 'ascendant-dao:local:0';
type Save = Record<string, any>;

async function atThePeak(page: Page, seasonal: boolean, edit: (save: Save) => void = () => {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.legacy.seasonal = seasonal;
  save.player.scene = null;
  save.circulation.phase = 'stabilize';
  save.circulation.stability = 100;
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
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Qi Cultivation' }).first().click();
}

/** Play the scene through as badly as it can be: every beat pressed at once, in time or not. */
async function playScene(page: Page) {
  await page.getByRole('button', { name: /^Play the breakthrough/ }).click();
  const scene = page.getByRole('dialog');
  for (let beat = 1; beat <= 5; beat++) {
    await expect(scene.getByText(`Beat ${beat} of 5`)).toBeVisible();
    await page.waitForTimeout(500);
    await scene.getByRole('button', { name: 'Now' }).press('Enter');
  }
  return scene;
}

test('a season’s breakthrough scene says it counts as a good hand, and keeps what it said', async ({ page }) => {
  await atThePeak(page, true);
  await expect(page.getByText(/In a season this counts as a good hand for everyone/)).toBeVisible();
  const scene = await playScene(page);
  await expect(scene.getByText(/In a season this counts as a good hand for everyone/)).toBeVisible();
  await expect(scene.getByText(/\+4% chance for this try/)).toBeVisible();
  await scene.getByRole('button', { name: 'Keep it for the attempt' }).click();
  await expect(page.getByText(/4 of 5 in time, \+4% chance/)).toBeVisible();
});

test('outside a season the scene promises what a good hand can win', async ({ page }) => {
  await atThePeak(page, false);
  await expect(page.getByText(/Up to 5% more chance and a finer result/)).toBeVisible();
  await expect(page.getByText(/In a season/)).toHaveCount(0);
});

test('a season’s storm faced by hand says how every bolt strikes', async ({ page }) => {
  // Foundation's peak, with a sky to face on the way into Core Formation.
  await atThePeak(page, true, (s) => {
    s.player.realm = 2;
    s.player.stage = 8;
    s.player.cultivation = 1e12;
    s.storm = null;
    // The storm only comes if the breakthrough's own roll holds, about one time in eight here: a master's
    // favour makes it certain, so this checks the storm's words and not the dice.
    s.lineage.masterId = 'fallingStarMistress';
    s.lineage.favourArmed = true;
  });
  await page.getByRole('button', { name: /Face it by hand/ }).click();
  const anyway = page.getByRole('button', { name: 'Face it anyway' });
  if (await anyway.isVisible().catch(() => false)) await anyway.click();
  const storm = page.getByRole('dialog');
  await expect(storm.getByText(/In a season every bolt you face yourself strikes 32% weaker/)).toBeVisible();
  await expect(storm.getByText(/You meet it well: −/)).toBeVisible({ timeout: 20_000 });
});
