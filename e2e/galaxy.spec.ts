import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The Three Thousand (roadmap stage 42): the galaxy page opens beside the Dao page, lists every Dao,
// finds one, and says what it takes to light its world. The list is the whole page without WebGL.

const KEY = 'ascendant-dao:local:0';

async function enter(page: Page, edit?: (save: Record<string, any>) => void) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  edit?.(save);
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
  await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item', { hasText: 'The Three Thousand' }).first().click();
  await expect(page.getByRole('heading', { name: 'The Three Thousand' })).toBeVisible();
}

test('every Dao is a world: find one, and see what lights it', async ({ page }) => {
  await enter(page, (save) => {
    save.daos.fire.level = 6;
    save.legacy.universe.epoch = 1;
    delete save.sum;
  });
  await expect(page.getByText(/101 of 3,000 worlds lit · 1 of your own Daos, 100 small/)).toBeVisible();
  await expect(page.getByText('3,000 Daos')).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search the Daos' }).fill('Dao of the Sword');
  await expect(page.getByText('1 Dao', { exact: true })).toBeVisible();
  await page.locator('.galaxy-row', { hasText: 'Dao of the Sword' }).click();
  await expect(page.getByText(/Lights when you reach Dao Seed in it, in any life/)).toBeVisible();
  await page.getByRole('button', { name: 'Back to Sword & Martial Paths' }).click();
  await expect(page.getByText(/of 108 lit/)).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search the Daos' }).fill('');
  await page.getByRole('combobox', { name: 'Lit or not' }).selectOption('lit');
  await expect(page.getByText('101 Daos')).toBeVisible();
});
