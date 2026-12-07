import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Treasures Under Heaven: the Heavenly Ranking says how many of its places you have held, and how
// each is held (now and subdued, now and wild, or before), and the achievement points back to it.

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

// The fixture holds ranks 5, 6 and 7; rank 24 was held in a past life.
function collection(save: Record<string, any>) {
  save.treasures.owned[0].subdued = true;
  save.treasures.owned[1].subdued = false;
  save.legacy.heavenlyTreasures = [...save.treasures.owned.map((t: { defId: string }) => t.defId), 'whisper_wind_pearl'];
}

test('the Heavenly Ranking counts the places held and says how each is held', async ({ page }) => {
  await enter(page, collection);
  await go(page, 'Treasures');
  await page.getByRole('tab', { name: 'The Rankings' }).click();
  const heavenly = page.getByRole('region', { name: 'The Heavenly Treasure Ranking' });
  await expect(heavenly.getByText('4 / 24 held')).toBeVisible();
  const table = heavenly.getByRole('table', { name: 'Heavenly Treasure Ranking' });
  await expect(table.getByRole('row').filter({ hasText: 'Nine Serene Wind Flame' })).toContainText('held, subdued');
  await expect(table.getByRole('row').filter({ hasText: 'Nine Dragon Lightning' })).toContainText('held, not yet subdued');
  await expect(table.getByRole('row').filter({ hasText: 'Whisper Wind Pearl' })).toContainText('held before');
  await expect(heavenly.getByText(/Ranks 1 to 4 are only made, by devouring/)).toBeVisible();
  const axe = await new AxeBuilder({ page }).include('[data-focus="treasures:heavenly"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations).toEqual([]);
});

test('Treasures Under Heaven on the Achievements page goes to the Heavenly Ranking', async ({ page }) => {
  await enter(page, collection);
  await go(page, 'Achievements');
  await page.locator('summary', { hasText: 'Fortune & Karma' }).click();
  // The Twenty Found has the same link; the first is Treasures Under Heaven's.
  await page.getByRole('button', { name: 'See the Heavenly Ranking' }).first().click();
  await expect(page.getByRole('tab', { name: 'The Rankings' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('region', { name: 'The Heavenly Treasure Ranking' })).toBeInViewport();
});

test('a collection on the Achievements page says what it counts over and names what is still missing', async ({ page }) => {
  await enter(page, collection);
  await go(page, 'Achievements');
  await page.locator('summary', { hasText: 'Fortune & Karma' }).click();
  const card = page.locator('.card').filter({ has: page.getByText('Treasures Under Heaven', { exact: false }) }).filter({ hasText: '25' }).first();
  await expect(card).toContainText('4 / 24 · across lives');
  await expect(card).toContainText(/Still to find: Void Devouring Flame, .*, and 14 more/);
  const axe = await new AxeBuilder({ page }).include('.card').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations).toEqual([]);
});
