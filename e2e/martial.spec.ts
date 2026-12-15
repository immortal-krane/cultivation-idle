import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The Martial Stage folded five separate things into one venue: the Rivals page, the Ranking Stele
// page, and the tournament and war panels that used to live in the sect hall. Folding screens
// together is exactly the kind of change that silently strands a button — the fight is still in the
// engine, the test still passes, and there is no longer anywhere to press it.
//
// So these are the rules: everything that moved is reachable, and nothing that moved was left
// behind in two places at once.

const KEY = 'ascendant-dao:local:0';

/** The page-walker's cultivator, sectless, as most players are for their first realms. */
function sectless(): string {
  return readFileSync('e2e/.shot-save.json', 'utf8');
}

/** The same cultivator, with a sect behind them, so the bouts have something to show. */
function member(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.sect = { ...save.sect, id: 'azureCloud', rank: 2, contribution: 5_000, totalContribution: 5_000 };
  return JSON.stringify(save);
}

async function load(page: Page, save: string) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
}

async function openNav(page: Page) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  return page.getByRole('navigation', { name: 'Sections' });
}

async function go(page: Page, label: string) {
  await (await openNav(page)).getByRole('button', { name: label, exact: false }).first().click();
}

test.describe('the Martial Stage', () => {
  test('the sidebar offers one venue where it used to offer two', async ({ page }) => {
    await load(page, sectless());
    const nav = await openNav(page);
    await expect(nav.getByRole('button', { name: 'Martial Stage', exact: false })).toBeVisible();
    // The pages these replaced are gone, not merely unlinked.
    await expect(nav.getByRole('button', { name: 'Ranking Stele' })).toHaveCount(0);
    await expect(nav.getByRole('button', { name: 'Rivals', exact: true })).toHaveCount(0);
  });

  test('the stele, its stakes and everyone cut into it are all on the stage', async ({ page }) => {
    await load(page, sectless());
    await go(page, 'Martial Stage');

    await expect(page.getByRole('heading', { name: 'The Martial Stage' })).toBeVisible();
    // Rank is true wherever you are looking, so it sits above the tabs rather than inside one.
    await expect(page.locator('#main').getByText(/Rank \d+ of \d+/)).toBeVisible();

    // The stele opens first: it is the part of the stage that is open to everybody.
    await expect(page.getByRole('tab', { name: 'The Stele' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText('What you are willing to stake')).toBeVisible();
    await expect(page.getByRole('button', { name: /A friendly bout/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Life and death/ })).toBeVisible();
    await expect(page.getByText('Your name, cut where everyone can read it.')).toBeVisible();
    // Every rival in the world, and you. The header says how many names that is, so the slab is
    // checked against the game's own count rather than a number baked into this file that has to
    // be edited every time the cast grows.
    const header = await page.locator('#main').getByText(/Rank \d+ of \d+/).first().innerText();
    const total = Number(header.match(/of (\d+)/)![1]);
    expect(total).toBeGreaterThan(7);
    await expect(page.locator('#main').getByText(/^\d+\. /)).toHaveCount(total);
  });

  test('a long slab scrolls inside the page, and the game itself never scrolls off the screen', async ({ page }) => {
    // Each power tag carries a screen reader's hidden words, placed absolutely. Placed against the
    // body, a slab of rivals left them far below the window, and past the end of the page the
    // whole game scrolled up after them (the owner, 2026-10-23).
    await load(page, sectless());
    await go(page, 'Martial Stage');
    await expect(page.getByText('Your name, cut where everyone can read it.')).toBeVisible();
    // Only once the page's entrance has finished: while it plays, it holds those words inside it.
    await page.waitForFunction(() => !document.querySelector('.page-enter')!.getAnimations().some((a) => a.playState === 'running'));
    const tallerThanTheWindow = () => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    expect(await tallerThanTheWindow()).toBeLessThanOrEqual(1);
  });

  test('the rivals themselves are a tab, not a second page', async ({ page }) => {
    await load(page, sectless());
    await go(page, 'Martial Stage');
    await page.getByRole('tab', { name: 'Rivals' }).click();

    await expect(page.getByText('the Azure Prodigy', { exact: true })).toBeVisible();
    // Every rival gets a card, and every card carries the one number that says whether to pick the
    // fight. The count comes from the slab so that adding a rival does not fail this test.
    const header = await page.locator('#main').getByText(/Rank \d+ of \d+/).first().innerText();
    const rivals = Number(header.match(/of (\d+)/)![1]) - 1; // the slab counts you as well
    await expect(page.getByText('In this duel:')).toHaveCount(rivals);
  });

  test('a rival who is not yet a friend can be sent a peace offering from their card', async ({ page }) => {
    const save = JSON.parse(sectless());
    for (const id of Object.keys(save.rivals)) save.rivals[id].relation = -80;
    await load(page, JSON.stringify(save));
    await go(page, 'Martial Stage');
    await page.getByRole('tab', { name: 'Rivals' }).click();

    const offer = page.getByRole('button', { name: /^Peace offering for / }).first();
    // The ring's contents are listed only once one is opened: on every card at once they froze the page.
    await expect(offer).toBeVisible();
    await expect(page.getByRole('option')).toHaveCount(0);
    await offer.click();
    await page.getByRole('listbox', { name: /^Gifts for / }).getByRole('option').first().click();
    await expect(page.getByRole('option')).toHaveCount(0);
    await offer.locator('xpath=..').getByRole('button', { name: /Send/ }).click();
    await expect(offer).toHaveText('Already gave a gift today');
  });

  test('a sectless cultivator is told why the bouts are closed rather than shown an empty tab', async ({ page }) => {
    await load(page, sectless());
    await go(page, 'Martial Stage');
    await page.getByRole('tab', { name: 'Sect Bouts' }).click();

    await expect(page.getByRole('heading', { name: 'No banner to fight under' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Enter the .* Tournament$/ })).toHaveCount(0);
  });

  test('a sect member can start both sect fights from the stage', async ({ page }) => {
    await load(page, member());
    await go(page, 'Martial Stage');
    await page.getByRole('tab', { name: 'Sect Bouts' }).click();

    await expect(page.getByRole('heading', { name: 'Tournaments' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Enter the Outer Tournament' })).toBeEnabled();
    await expect(page.getByRole('heading', { name: 'Sect War' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Battle 1 of 5:/ })).toBeEnabled();
  });

  test('the sect hall points at the stage instead of keeping a second copy of the fights', async ({ page }) => {
    await load(page, member());
    await go(page, 'Sect');

    const main = page.locator('#main');
    await expect(main.getByRole('heading', { name: 'Fighting for the sect' })).toBeVisible();
    await expect(main.getByText('Martial Stage')).toBeVisible();
    // The buttons themselves live in exactly one place now.
    await expect(main.getByRole('button', { name: /^Enter the .* Tournament$/ })).toHaveCount(0);
    await expect(main.getByRole('button', { name: /^Battle \d of 5:/ })).toHaveCount(0);
    // What the sect hall is actually for is untouched.
    await expect(main.getByRole('heading', { name: 'Mission Board' })).toBeVisible();
  });
});
