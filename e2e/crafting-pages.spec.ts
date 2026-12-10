import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The crafting pages of the UI review (2026-12-09).


const KEY = 'ascendant-dao:local:0';

async function enter(page: Page, edit: (save: Record<string, any>) => void = () => {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  edit(save);
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeAttached({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
}

async function go(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item', { hasText: name }).first().click();
}

test('Alchemy can be narrowed to what a pill is for', async ({ page }) => {
  await enter(page);
  await go(page, 'Alchemy');
  const kinds = page.getByRole('group', { name: 'What it makes' });
  await kinds.getByRole('button', { name: 'For breakthroughs and storms' }).click();
  await expect(page.getByRole('status').filter({ hasText: /^\d+ recipes?$/ })).toBeVisible();
  await kinds.getByRole('button', { name: 'Everything' }).click();
});

test('Formations shows what is set first, and a set disc is replaced with both side by side', async ({ page }) => {
  await enter(page, (save) => {
    save.formations.slots[0] = 'disc_lesserGathering';
    save.bank.disc_herbNurturing = 2;
  });
  await go(page, 'Formations');
  const slots = page.getByRole('heading', { name: 'Cave Abode Formations' });
  expect((await slots.boundingBox())!.y).toBeLessThan((await page.getByRole('region', { name: 'Find a recipe' }).boundingBox())!.y);
  const card = page.locator('.card', { has: page.getByRole('button', { name: /^Take up the / }) }).first();
  const current = (await card.locator('strong').first().innerText()).trim();
  await card.getByRole('combobox', { name: /^Replace the .* in slot 1$/ }).selectOption({ index: 1 });
  const place = card.getByLabel('In its place');
  await expect(place).toContainText('In its place:');
  await expect(place).toContainText('goes back to your ring');
  await place.getByRole('button', { name: /^Set the .* here$/ }).click();
  await expect(page.locator('.card', { has: page.getByRole('button', { name: /^Take up the / }) }).first().locator('strong').first()).not.toHaveText(current);
});

test('Divination folds the mansion families and says a reading under it', async ({ page }) => {
  await enter(page, (save) => {
    save.bank.fate_thread = 100_000;
    save.bank.star_fragment = 1_000;
    save.divination.readings = {};
  });
  await go(page, 'Divination');
  await expect(page.locator('#main details.venue').filter({ hasText: 'attuned' })).toHaveCount(4);
  await expect(page.locator('#main details.venue[open]').filter({ hasText: 'attuned' })).toHaveCount(0);
  // Pinned by its name: once cast, its button is disabled and an "enabled" filter would move on.
  const open = page.locator('.card', { has: page.getByRole('button', { name: /^Cast/ }) }).filter({ has: page.locator('button:enabled') }).first();
  const name = (await open.locator('strong').first().innerText()).trim();
  const card = page.locator('.card').filter({ has: page.locator('strong', { hasText: name }) }).filter({ has: page.getByRole('button', { name: /^Cast/ }) });
  await card.getByRole('button', { name: /^Cast/ }).click();
  await expect(card.getByRole('status')).not.toBeEmpty();
});
