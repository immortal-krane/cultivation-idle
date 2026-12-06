import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The breakthrough pill hint (the idle audit, 2026-12-06): "you can brew it now" only when the brew
// would start, never beside a list of what is still missing. The fixture stands in Spirit Severing,
// so the hint is for the Void Crossing Pill (Alchemy 82).

const KEY = 'ascendant-dao:local:0';
const INPUTS = { starlight_dew_grass: 2, starfall_iron: 1, bodhi_leaf: 1, spirit_shard: 2 };

async function enter(page: Page, edit: (save: Record<string, any>) => void) {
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
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Qi Cultivation', exact: false }).first().click();
}

/** Alchemy high enough, no Void Crossing Pill of any grade, and the ingredients as given. */
function prepared(have: Record<string, number>) {
  return (save: Record<string, any>) => {
    save.skills.alchemy.xp = 3_000_000;
    for (const k of Object.keys(save.bank)) if (k.startsWith('void_crossing_pill') || k in INPUTS) delete save.bank[k];
    Object.assign(save.bank, have);
  };
}

test('with an ingredient missing, it says the level is enough and the brew waits', async ({ page }) => {
  const { starfall_iron: _missing, ...rest } = INPUTS;
  await enter(page, prepared(rest));
  await expect(page.getByText(/Your Alchemy is high enough; it waits on the ingredients below\./).first()).toBeVisible();
  await expect(page.getByText(/you can brew it now/)).toHaveCount(0);
  await expect(page.getByText(/You still need:/).first()).toBeVisible();
});

test('with everything held, it says you can brew it now and lists nothing missing', async ({ page }) => {
  await enter(page, prepared(INPUTS));
  await expect(page.getByText(/you can brew it now/).first()).toBeVisible();
  await expect(page.getByText(/You still need:/)).toHaveCount(0);
});

test('the other ways to the pill are folded beside it, and it says the pill is optional', async ({ page }) => {
  await enter(page, prepared({}));
  const fold = page.locator('details', { has: page.getByText('Other ways to a Void Crossing Pill') }).first();
  await expect(fold).toBeVisible();
  await fold.locator('summary').click();
  await expect(fold.getByText(/Optional: the breakthrough can be tried without one/)).toBeVisible();
  await expect(fold.getByText(/auction house/)).toBeVisible();
  await expect(fold.getByText(/carries it on rounds of the towns/)).toBeVisible();
});
