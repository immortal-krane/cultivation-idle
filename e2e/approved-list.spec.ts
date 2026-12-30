import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The owner's approved list of 2026-12-22 (docs/NEXT-STAGE.md): finding things by what they do, the walk's
// finds as a plain list, a craft's missing materials given to the puppets, and the demonic road's pearls.

const KEY = 'ascendant-dao:local:0';
type Save = Record<string, any>;

async function enter(page: Page, section: string, edit: (save: Save) => void = () => {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.scene = null;
  edit(save);
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(400);
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button', { name: 'Close' }).first().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: section }).first().click();
}

const noSideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);

test('opportunity paintings show the full scene', async ({ page }) => {
  await enter(page, 'Opportunities', (save) => {
    save.opportunities.inbox = ['companionMeeting', 'spiritSpring', 'aCupFromTheSpring'].map((id, i) => ({
      id, uid: i + 1, foundAt: Date.now(), realm: 0, rivalId: null, companionId: i ? null : 'duZhanhun',
    }));
  });
  const paintings = page.locator('.opportunity-painting');
  await expect(paintings).toHaveCount(3);
  for (const painting of await paintings.all()) {
    await expect(painting).toBeVisible();
    await painting.evaluate((img: HTMLImageElement) => img.decode());
    await expect(painting).toHaveCSS('object-fit', 'contain');
    await expect(painting).toHaveCSS('mask-image', 'none');
  }
  expect(await noSideways(page)).toBe(true);
});

test('the Storage Ring shows only what gives the effect asked for', async ({ page }) => {
  await enter(page, 'Storage Ring', (s) => {
    s.bank = { spirit_grass: 5, minor_healing_pill: 3, qi_gathering_pill: 2 };
  });
  await expect(page.locator('.bank-slot').first()).toBeVisible();
  expect(await page.locator('.bank-slot').count()).toBeGreaterThan(2);
  await page.getByRole('combobox', { name: /effect/i }).selectOption('Healing');
  await expect(page.locator('.bank-slot')).toHaveCount(1);
  expect(await noSideways(page)).toBe(true);
  await page.screenshot({ path: `test-results/look-ring-${test.info().project.name}.png` });
});

test('a land can be walked by list, one short walk at a time', async ({ page }) => {
  test.setTimeout(90_000);
  await enter(page, 'The World', (s) => {
    s.map = { ...s.map, regionId: 'azureFoothills', travellingTo: null };
    s.walk = { picked: {}, landmarks: [], secrets: [] };
  });
  await page.getByRole('button', { name: /^Cloudrest Town/ }).first().click();
  const sheet = page.getByRole('dialog');
  await sheet.getByText('Walk by list').click();
  const stone = sheet.getByRole('button', { name: 'Go there: The Sword-Testing Stone' });
  await stone.click();
  await expect(sheet.getByText(/On the way: The Sword-Testing Stone/)).toBeVisible();
  expect(await noSideways(page)).toBe(true);
  await page.screenshot({ path: `test-results/look-walklist-${test.info().project.name}.png` });
  // Turning back finds nothing; going all the way does.
  await sheet.getByRole('button', { name: 'Turn back from The Sword-Testing Stone' }).click();
  await expect(stone).toBeVisible();
  await stone.click();
  await expect(sheet.getByText('You reach The Sword-Testing Stone.')).toBeVisible({ timeout: 20_000 });
  await expect(stone).toHaveCount(0);
});

test('a Demonic cultivator spends a Blood Pearl from the Combat page', async ({ page }) => {
  await enter(page, 'Combat', (s) => {
    s.player.karma = -60;
    s.player.bloodRefining = 'restrained';
    s.player.bloodPearls = 2;
  });
  await expect(page.getByText('Blood Pearls: 2 of 3')).toBeVisible();
  await page.getByRole('button', { name: /^Swallow one/ }).click();
  await expect(page.getByText('Blood Pearls: 1 of 3')).toBeVisible();
  await expect(page.getByText('A pearl already burns in your blood.')).toBeVisible();
  expect(await noSideways(page)).toBe(true);
  await page.screenshot({ path: `test-results/look-pearls-${test.info().project.name}.png` });
});

test('a treasure can be told to keep its rank, and one is tempered every day', async ({ page }) => {
  await enter(page, 'Treasures');
  await page.getByRole('button', { name: 'Details' }).nth(1).click();
  await page.getByRole('button', { name: 'Hold its rank' }).first().click();
  await expect(page.getByRole('button', { name: /^Held at rank/ })).toBeVisible();
  await page.getByRole('checkbox', { name: /^Temper it every day/ }).check();
  await expect(page.getByLabel(/to always keep$/)).toBeVisible();
  await page.getByRole('checkbox', { name: /^Temper it every day/ }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  expect(await noSideways(page)).toBe(true);
  await page.screenshot({ path: `test-results/look-treasures-${test.info().project.name}.png` });
});

test('a batch short of herbs sends the puppets for them', async ({ page }) => {
  await enter(page, 'Alchemy', (s) => {
    s.bank = { minor_healing_pill: 1 };
    s.abode.rooms = { ...s.abode.rooms, puppetWorkshop: 5 };
    s.puppets.workers[0].puppet = 'puppet_spiritJadeWorker';
    s.lastRecipe = { alchemy: { actionId: 'brew_minor_healing', mode: 'times', qty: 50, keep: 0 } };
  });
  // The plan opens by itself when the batch is short: open it only if it is shut.
  const plan = page.locator('details').filter({ has: page.locator('summary', { hasText: 'Plan this batch' }) }).last();
  await expect(plan).toBeVisible();
  if ((await plan.getAttribute('open')) === null) await plan.locator('summary').first().click();
  await expect(plan).toContainText('to gather what is missing');
  await plan.getByRole('button', { name: 'Send 1 puppet to gather what is missing' }).click();
  await expect(page.getByText(/1 puppet is gathering for this batch\. No puppet free for: Morning Dew Lotus/).first()).toBeVisible();
  expect(await noSideways(page)).toBe(true);
  await page.screenshot({ path: `test-results/look-gather-${test.info().project.name}.png` });
});

test('the Codex shows only what gives the effect asked for', async ({ page }) => {
  await enter(page, 'Codex');
  const effect = page.getByRole('combobox', { name: /^Effect/ });
  await effect.selectOption('Healing');
  await expect(page.getByText('Minor Healing Pill').locator('visible=true').first()).toBeVisible();
  await expect(page.getByText('Copper Ore', { exact: true }).locator('visible=true')).toHaveCount(0);
  expect(await noSideways(page)).toBe(true);
  await page.screenshot({ path: `test-results/look-codex-${test.info().project.name}.png` });
});

test('late cultivation shows completed writing without dead jumps', async ({ page }) => {
  await enter(page, 'Cultivation', (save) => {
    save.player.realm = 41;
    save.legacy.nameInDao = { name: 'Ink', dao: 'fire', life: save.legacy.lives };
  });
  await expect(page.getByText(/Ink, written beside/)).toBeVisible();
  const inscription = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Your name in the Dao' }) }).last();
  await expect(inscription).toBeVisible();
  await expect(inscription.getByRole('button')).toHaveCount(0);
  await expect(page.getByText(/Past the last page/)).toHaveCount(0);
  const crossing = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Across universes' }) }).last();
  await expect(crossing).toBeVisible();
  await expect(crossing.getByRole('button')).toHaveCount(0);
});
