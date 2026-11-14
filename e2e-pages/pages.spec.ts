import { readFileSync } from 'node:fs';
import { expect, test, type ConsoleMessage, type Page } from '@playwright/test';

// Walks every screen in the side panel on a cultivator advanced enough to have unlocked them all,
// and asserts each one renders without throwing. A page that crashes still "passes" a unit test
// suite, because the crash happens in React and not in the engine — this is the net for that.

const SAVE = readFileSync('e2e/.shot-save.json', 'utf8');
const KEY = 'ascendant-dao:local:0';

/** Every nav label, in sidebar order. */
const PAGES = [
  'Cultivation', 'Meridians', 'Dao', 'Physique', 'Gu Cultivation', 'Seclusion', 'Character',
  'Combat', 'Techniques',
  'Opportunities', 'Treasures', 'Auction House', 'The Region', 'World Events', 'Almanac',
  'Sects', 'My Sect', 'Rivals', 'Ranking Stele', 'Dao Companion', 'Master & Disciples',
  'Cave Abode', 'Storage Ring',
  'Herb Gathering', 'Mining', 'Spirit Woodcutting', 'Alchemy', 'Artifact Forging',
  'Talisman Crafting', 'Formations', 'Spirit Cuisine', 'Spirit Farming', 'Beast Taming',
  'Puppetry', 'Divination',
  'Legacy', 'Achievements', 'Codex',
  'Account & Saves', 'Policies',
];

async function enter(page: Page) {
  await page.addInitScript(([key, save]) => localStorage.setItem(key, save), [KEY, SAVE] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
}

test('every screen in the side panel renders', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m: ConsoleMessage) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  await enter(page);
  const nav = page.getByRole('navigation', { name: 'Sections' });

  const missing: string[] = [];
  for (const label of PAGES) {
    // The label lives in its own span; the button's accessible name also carries its badge.
    const item = nav.locator('button', { has: page.locator('span', { hasText: new RegExp(`^${label}$`) }) }).first();
    if ((await item.count()) === 0) {
      missing.push(label);
      continue;
    }
    await item.click();
    // Every screen must put a heading up. A blank page is the failure this is hunting.
    await expect(page.locator('#main h1, #main h2, #main h3').first(), `${label} rendered nothing`).toBeVisible({
      timeout: 15_000,
    });
  }

  expect(missing, 'nav entries that do not exist').toEqual([]);
  expect(errors, 'console errors while walking the side panel').toEqual([]);
});
