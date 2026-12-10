import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// The things you asked for (roadmap stage 40), release 1: the worn set marked, amounts from the
// sect vault, every inheritance's stats on its card, and treasures found by what they give.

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

test('the set you are wearing is marked, and Change into it waits for another', async ({ page }) => {
  await enter(page, (save) => {
    save.gearSets = [];
  });
  await go(page, 'Character');
  await page.getByRole('tab', { name: 'Strength' }).click();
  await page.getByLabel('Name for a new set').fill('Now');
  await page.getByRole('button', { name: 'Save what I have on as a set' }).click();
  await expect(page.getByText('Wearing now')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Wearing it' })).toBeDisabled();
});

test('the sect vault takes as many as you choose in one press', async ({ page }) => {
  await enter(page, (save) => {
    save.sect.id = 'azureCloud';
    save.sect.contribution = 10_000;
  });
  await go(page, 'Sect');
  await page.getByRole('button', { name: 'Treasury', exact: true }).click();
  const count = page.getByRole('spinbutton', { name: /^How many / }).first();
  await count.fill('3');
  const take = page.getByRole('button', { name: /^Take 3 / }).first();
  await expect(take).toBeEnabled();
  await take.click();
  // Said in the Chronicle: on its line under the page, or in the scroll once it is opened.
  await expect(page.locator('.log-entry, .chronicle-line-text').filter({ hasText: /for 3× / }).first()).toBeAttached();
});

test('every inheritance shows what it gives without being held', async ({ page }) => {
  await enter(page);
  await go(page, 'Techniques');
  await page.getByRole('tab', { name: 'Inheritances' }).click();
  await page.locator('summary', { hasText: 'Supreme Inheritance Arts' }).click();
  await expect(page.locator('details[open]').getByText(/^At Fragile:/).first()).toBeVisible();
});

test('treasures can be found by a bonus they give, strongest first', async ({ page }) => {
  await enter(page, (save) => {
    // A fourth treasure, so the vault is big enough to need finding in.
    save.treasures.owned.push({ ...save.treasures.owned[0], uid: 999 });
  });
  await go(page, 'Treasures');
  const finder = page.getByRole('region', { name: 'Find a treasure' });
  const pick = finder.getByRole('combobox', { name: 'Find treasures by a bonus they give' });
  const first = await pick.locator('option').nth(1).getAttribute('value');
  await pick.selectOption(first!);
  await expect(finder.getByText(/found, most /)).toBeVisible();
  await finder.getByRole('button', { name: 'Clear' }).click();
  await expect(finder.getByText(/found, most /)).toHaveCount(0);
});

// Release 2: cultivation options in view, drop chances with their working, and consignments found
// as the market finds things.

test('route and pace are in view on the Cultivation page, with no fold to open', async ({ page }) => {
  await enter(page);
  await go(page, 'Qi Cultivation');
  await expect(page.getByRole('combobox', { name: 'Circulation route' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Pace' })).toBeVisible();
});

test('a beast’s drops give their real chance and how it is reached', async ({ page }) => {
  await enter(page, (save) => {
    save.player.luck = 90;
  });
  await go(page, 'Combat');
  const drops = page.locator('summary', { hasText: /^Details: figures, comparison, drops$/ }).first();
  await drops.click();
  await expect(page.locator('details[open]').getByText(/fortune/).first()).toBeVisible();
});

test('consignments are picked from a list with the market’s kinds and search', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.map = { ...save.map, regionId: 'azureFoothills', travellingTo: null };
  if (!save.map.visited.includes('azureFoothills')) save.map.visited.push('azureFoothills');
  save.action = null;
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  await go(page, 'The World');
  const whole = page.getByRole('button', { name: 'See the whole map' });
  if (await whole.count()) await whole.click();
  await page.getByRole('button', { name: /^Cloudrest Town/ }).click();
  await page.getByRole('tab', { name: /Auction/ }).click();
  const list = page.getByRole('listbox', { name: 'Things you can consign' });
  await expect(list).toBeVisible();
  const first = list.getByRole('option').first();
  const name = (await first.textContent())!.trim().split(' · ')[0].replace(/^\S+\s/, '');
  await page.getByRole('searchbox', { name: 'Find something to consign' }).fill(name.slice(0, 5));
  await list.getByRole('option').first().click();
  await expect(list.getByRole('option', { selected: true })).toHaveCount(1);
  await expect(page.getByText('You receive')).toBeVisible();
  // The town's own painting is audited elsewhere; this is the consignment's list.
  const { violations } = await new AxeBuilder({ page }).include('.consign-list').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
});

// Release 3: dungeon runs you can count, stop and come back to.

test('a dungeon can be entered for a set number of runs, left, and gone back into', async ({ page }) => {
  await enter(page, (save) => {
    save.player.hp = 1e12;
    save.spiritStones = 1e9;
    save.action = null;
  });
  await go(page, 'Combat');
  await page.getByRole('tab', { name: /Dungeons/ }).click();
  const first = page.getByRole('combobox', { name: /^How many runs of the / }).first();
  await first.selectOption('2');
  // The select gives way to the run's buttons once entered, so the card is found by the dungeon's name.
  const name = (await first.getAttribute('aria-label'))!.replace('How many runs of the ', '');
  const card = page.locator('.card').filter({ has: page.locator('strong', { hasText: name }) }).last();
  await card.getByRole('button', { name: 'Enter dungeon' }).click();
  await expect(card.getByText(/1 more run after this/)).toBeVisible();
  await card.getByRole('button', { name: 'Stop after this run' }).click();
  await expect(card.getByText(/stops when this run ends/)).toBeVisible();
  await card.getByRole('button', { name: 'Leave, keep my place' }).click();
  await expect(card.getByRole('button', { name: /^Go back in at floor / })).toBeVisible();
  await card.getByRole('button', { name: /^Go back in at floor / }).click();
  await expect(card.getByRole('button', { name: 'Leave, keep my place' })).toBeVisible();
});

// Release 4: favourites kept on top, and a sidebar you fold and arrange.

test('a starred item comes first in the ring, and stays a favourite', async ({ page }) => {
  await enter(page);
  await go(page, 'Storage Ring');
  const slots = page.locator('.bank-slot');
  const last = slots.last();
  const name = (await last.getAttribute('title'))!.split(',')[0];
  await last.click();
  await page.getByRole('button', { name: `Mark ${name} a favourite` }).click();
  await expect.poll(async () => (await slots.first().getAttribute('title'))!.startsWith(`${name}, a favourite`)).toBe(true);
});

test('sidebar groups fold, and can be moved', async ({ page }) => {
  await enter(page);
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  const nav = page.getByRole('navigation', { name: 'Sections' });
  const headings = () => nav.locator('.nav-group > span[id]').allTextContents();
  // Fold Legacy: its pages go, apart from the one you stand on.
  const legacy = nav.locator('.nav-group', { hasText: 'Legacy' });
  await expect(nav.getByRole('button', { name: 'Codex', exact: true })).toBeVisible();
  await legacy.getByRole('button', { name: /^Fold/ }).click();
  await expect(nav.getByRole('button', { name: 'Codex', exact: true })).toHaveCount(0);
  await legacy.getByRole('button', { name: /^Unfold/ }).click();
  await expect(nav.getByRole('button', { name: 'Codex', exact: true })).toBeVisible();
  // Move the second group up: it becomes the first.
  const before = await headings();
  await nav.getByRole('button', { name: 'Arrange the groups' }).click();
  await nav.getByRole('button', { name: `Move ${before[1]} up` }).click();
  expect((await headings())[0]).toBe(before[1]);
  await nav.getByRole('button', { name: 'Back to the usual order' }).click();
  expect(await headings()).toEqual(before);
});
