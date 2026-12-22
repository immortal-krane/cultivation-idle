import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { KINGDOMS } from '../src/data/arcs';
import { MASTERS } from '../src/data/lineage';

// The player batch of 2026-12-06 in the browser: each ask checked where the player meets it.
// The rules are the engine's (src/engine/*.test.ts); these check the screens reach them.

const KEY = 'ascendant-dao:local:0';
type Save = Record<string, any>;

async function enter(page: Page, edit: (save: Save) => void = () => {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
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

async function go(page: Page, name: string | RegExp) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name }).first().click();
}

async function openPlace(page: Page, name: RegExp) {
  await go(page, 'The World');
  const whole = page.getByRole('button', { name: 'See the whole map' });
  if (await whole.count()) await whole.click();
  await page.getByRole('button', { name }).first().click();
}

test('the breakthrough scene counts a beat the moment the button goes down (Pinbat)', async ({ page }) => {
  await enter(page, (s) => {
    s.player.scene = null;
    s.circulation.phase = 'stabilize';
    s.circulation.stability = 100;
  });
  await go(page, 'Qi Cultivation');
  await page.getByRole('button', { name: /^Play the breakthrough/ }).click();
  const scene = page.getByRole('dialog');
  await expect(scene.getByText('Beat 1 of 5')).toBeVisible();
  const now = scene.getByRole('button', { name: 'Now' });
  const box = (await now.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  // Counted on the press, before the mouse is let go.
  await expect(scene.getByText('Beat 2 of 5')).toBeVisible();
  await page.mouse.up();
  // And the click that follows is not counted a second time.
  await page.waitForTimeout(300);
  await expect(scene.getByText('Beat 2 of 5')).toBeVisible();
});

test('a beast can be given a name of its own, and keeps its kind beside it (Shinobi)', async ({ page }) => {
  await enter(page, (s) => {
    s.abode.rooms.beastPen = 1;
    s.beasts.owned.push({ uid: 900, species: 'baize', xp: 0, bound: 0 });
  });
  await go(page, 'Beast Taming');
  await page.getByText('Give it a name').first().click();
  const field = page.getByRole('textbox', { name: /^A name for your .* #900$/ });
  await field.fill('Little Moon');
  await page.getByRole('button', { name: 'Name it' }).click();
  // Its own name, its kind beside it, and the fold now offers a rename.
  await expect(page.getByText(/Little Moon #900 · /)).toBeVisible();
  await expect(page.getByText('Rename it')).toBeVisible();
});

test('a waiting master’s task and a companion’s request put a dot on their pages', async ({ page }) => {
  await enter(page, (s) => {
    s.lineage.masterId = s.lineage.masterId ?? MASTERS[0].id;
    s.lineage.task = { kind: 'visit', itemId: null, qty: 1, monsterId: null, since: 0, regionId: 'azureFoothills', untilDay: 99_999, text: 'Visit the foothills.' };
    const who = Object.keys(s.companions.met ?? {})[0] ?? 'x';
    s.companions.ask = { id: who, kind: 'meet', itemId: null, qty: 1, monsterId: null, since: 0, regionId: 'azureFoothills', untilDay: 99_999, text: 'Meet me.' };
  });
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  const nav = page.getByRole('navigation', { name: 'Sections' });
  await expect(nav.getByRole('button', { name: /Master & Disciples/ }).getByLabel('needs your attention')).toBeVisible();
  await expect(nav.getByRole('button', { name: /Dao Companion/ }).getByLabel('needs your attention')).toBeVisible();
});

test('a sect mission can be put on the activity queue from the board (Kit)', async ({ page }) => {
  await enter(page, (s) => {
    s.sect.id = 'nineStar';
    s.sect.rank = 1;
    s.sect.missions = [];
    s.sect.nextPostAt = 0;
    s.activityQueue = [];
  });
  await go(page, /^Sect/);
  const queue = page.getByRole('button', { name: 'Queue it' }).first();
  await expect(queue).toBeVisible({ timeout: 15_000 });
  await queue.click();
  await expect(page.getByRole('status').filter({ hasText: /^Queued / }).first()).toBeVisible();
});

test('a town market puts what is made there in its own section first (Chaim)', async ({ page }) => {
  await enter(page, (s) => {
    s.map = { ...s.map, regionId: 'azureFoothills', travellingTo: null };
    if (!s.map.visited.includes('azureFoothills')) s.map.visited.push('azureFoothills');
  });
  await openPlace(page, /^Cloudrest Town/);
  await page.getByRole('tab', { name: /Market/ }).click();
  const made = page.getByRole('heading', { name: 'Made here' });
  await expect(made).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Everything else' })).toBeVisible();
});

test('a throne holder can tick to answer a pretender themself (Xie Yang)', async ({ page }) => {
  const k = KINGDOMS[0];
  await enter(page, (s) => {
    s.arcs.throne = { kingdomId: k.id, sinceDay: 0, taxDay: 0 };
    s.arcs.nextPretenderDay = 99_999;
    s.map = { ...s.map, regionId: k.capital, travellingTo: null };
    if (!s.map.visited.includes(k.capital)) s.map.visited.push(k.capital);
  });
  await go(page, 'The World');
  await page.getByRole('button', { name: /your throne/ }).click();
  const box = page.getByRole('checkbox', { name: /answer them myself/ });
  await expect(box).toBeVisible({ timeout: 15_000 });
  await box.check();
  await expect(box).toBeChecked();
});

test('the Combat page says when your weapon has fallen two realms behind, and where to fix it (Kit)', async ({ page }) => {
  await enter(page, (s) => {
    s.player.realm = Math.max(s.player.realm, 5);
    s.natal = { ...(s.natal ?? {}), itemId: null };
    s.natalExtra = [];
    s.equipment.weapon = 'iron_sword';
    s.bank.iron_sword = s.bank.iron_sword ?? 0;
  });
  await go(page, 'Combat');
  await expect(page.getByRole('status').filter({ hasText: /hits like a weapon of that realm/ })).toBeVisible();
  await page.getByRole('button', { name: 'How to get stronger' }).click();
  await expect(page.getByRole('heading', { name: 'Getting stronger' })).toBeInViewport();
});

test('a dungeon can be put on the activity queue for a number of runs (Kit)', async ({ page }) => {
  await enter(page, (s) => {
    s.player.hp = 1e12;
    s.spiritStones = 1e9;
    s.activityQueue = [];
    // Busy, so the runs wait their turn. A player only meditating starts the first run at once, and
    // the fight then takes the card's place.
    s.action = { type: 'skill', actionId: 'cut_peach_wood', progressSec: 0 };
  });
  await go(page, 'Combat');
  await page.getByRole('tab', { name: /Dungeons/ }).click();
  const first = page.getByRole('combobox', { name: /^How many runs of the / }).first();
  await first.selectOption('2');
  const name = (await first.getAttribute('aria-label'))!.replace('How many runs of the ', '');
  const card = page.locator('.card').filter({ has: page.locator('strong', { hasText: name }) }).last();
  await card.getByRole('button', { name: 'Queue', exact: true }).click();
  await expect(card.getByRole('status').filter({ hasText: 'Queued 2 runs.' })).toBeVisible();
});

test('the Overview names a few things worth doing now, each with a way there (Kit)', async ({ page }) => {
  await enter(page);
  await go(page, 'Overview');
  const list = page.getByRole('list', { name: 'Worth doing now' });
  await expect(list).toBeVisible();
  const items = list.getByRole('listitem');
  expect(await items.count()).toBeGreaterThan(0);
  expect(await items.count()).toBeLessThanOrEqual(4);
  await expect(items.first().getByRole('button')).toBeVisible();
});
