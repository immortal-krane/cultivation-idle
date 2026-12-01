import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { GALAXY_RADIUS } from '../src/world3d/galaxy/catalogue';

// The Three Thousand (roadmap stage 42): the galaxy page opens beside the Dao page, lists every Dao,
// finds one, and says what it takes to light its world. The list is the whole page without WebGL.

const KEY = 'ascendant-dao:local:0';
const SETTINGS = 'ascendant-dao:settings:v1';

async function enter(page: Page, edit?: (save: Record<string, any>) => void, settings?: Record<string, unknown>) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  edit?.(save);
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  if (settings) await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [SETTINGS, JSON.stringify(settings)] as const);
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
  await expect(page.getByText(/of 110 lit/)).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search the Daos' }).fill('');
  // The less used filters fold away, and say when one is set (the Daos page review, 2026-11-30).
  await page.getByText('Filters and order').click();
  await page.getByRole('combobox', { name: 'Lit or not' }).selectOption('lit');
  await expect(page.getByText('101 Daos')).toBeVisible();
  await expect(page.getByText('· 1 set')).toBeVisible();
});

test('a lit world up close: make its offering, tend it, and send a vent down a valley', async ({ page }) => {
  await enter(page, (save) => {
    save.daos.fire.level = 6;
    save.bank.copper_ore = 50;
    save.spiritStones = Math.max(save.spiritStones ?? 0, 10_000);
    save.legacy.worlds = {};
    if (save.action?.type === 'tendWorld') save.action = null;
    delete save.sum;
  });
  await page.getByRole('searchbox', { name: 'Search the Daos' }).fill('Dao of Fire');
  await page.locator('.galaxy-row', { hasText: 'Dao of Fire' }).click();
  await expect(page.getByText('A volcanic world.')).toBeVisible();
  await expect(page.getByRole('list', { name: 'How far this world has grown' })).toContainText('Seed');
  await page.getByRole('button', { name: 'Make the offering' }).click();
  await page.getByRole('button', { name: 'Tend this world' }).click();
  await expect(page.getByRole('button', { name: 'Stop tending' })).toBeVisible();
  await expect(page.getByText('Redirect the eruptions')).toBeVisible();
  // The vents fill while tending: in a few seconds the fastest has something to send.
  const vent = page.getByRole('button', { name: 'Send vent 3 down a valley' });
  await expect(vent).toBeEnabled({ timeout: 20_000 });
  await vent.click();
  await page.getByRole('button', { name: 'Stop tending' }).click();
  await expect(page.getByRole('button', { name: 'Tend this world' })).toBeVisible();
});

test('a sanctuary made active, and a ship sent from it', async ({ page }) => {
  await enter(page, (save) => {
    save.daos.water.level = 6;
    save.daos.fire.level = 6;
    save.spiritStones = Math.max(save.spiritStones ?? 0, 1_000_000);
    save.legacy.worlds = { water: { stage: 4, progressSec: 0, paid: false, region: 'Water & Oceans' } };
    save.legacy.sanctuaries = [];
    save.legacy.expeditions = [];
    delete save.sum;
  });
  await page.getByRole('searchbox', { name: 'Search the Daos' }).fill('Dao of Water');
  await page.locator('.galaxy-row', { hasText: 'Dao of Water' }).click();
  await expect(page.getByText('A sanctuary at rest')).toBeVisible();
  await page.getByRole('button', { name: 'Make it active' }).click();
  await expect(page.getByText('An active sanctuary')).toBeVisible();
  await expect(page.getByText(/1 of 3 sanctuaries active/).first()).toBeVisible();
  await page.getByRole('combobox', { name: 'Where the ship goes' }).selectOption('fire');
  await page.getByRole('button', { name: 'Send a ship' }).click();
  await expect(page.getByText(/Its ship is out to Flame & Combustion/)).toBeVisible();
});

// The region names over the galaxy (GalaxyScene.tsx, Labels), and how much of the galaxy the
// picture holds.
//
// Each name was centred on its region's place on screen and the picture cut whatever hung over its
// edge, and the camera stood the same distance off whatever the picture's shape. A phone's picture
// is tall and narrow (324 by 574 at 390 wide): the arms ran off both sides, and of the 13 to 15
// names showing 6 to 8 were cut, "Thunder & Lightning" down to "UNDER & LIGHTNING" (AD-0084,
// 2026-11-26). On a desktop's wide picture nothing was cut.
test.describe('the names over the galaxy', () => {
  type Framing = { distance: number; reach: number };

  /** Every name the galaxy is showing, and how far each hangs over the picture's edge. */
  const names = (page: Page) =>
    page.evaluate(() => {
      const stage = document.querySelector('.galaxy-stage');
      if (!stage) return [];
      const s = stage.getBoundingClientRect();
      return [...document.querySelectorAll<HTMLElement>('.galaxy-label')]
        .filter((el) => el.style.opacity === '1')
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { name: el.textContent ?? '', over: Math.round(Math.max(0, s.left - r.left, r.right - s.right, s.top - r.top, r.bottom - s.bottom)) };
        });
    });

  /** The galaxy, drawn and named. It is its own download, and software draws its first frame slowly. */
  async function galaxy(page: Page, size: { width: number; height: number }, settings?: Record<string, unknown>) {
    await page.setViewportSize(size);
    await enter(page, undefined, settings);
    await page.locator('.galaxy-stage canvas').scrollIntoViewIfNeeded({ timeout: 30_000 });
    await expect.poll(async () => (await names(page)).length, { timeout: 30_000 }).toBeGreaterThan(3);
  }

  /** Turn the galaxy by hand: a drag across the picture, begun where no name lies. */
  async function turn(page: Page, by: number) {
    const from = await page.evaluate(() => {
      const canvas = document.querySelector('.galaxy-stage canvas')!;
      const r = canvas.getBoundingClientRect();
      for (let y = Math.min(r.bottom, innerHeight) - 14; y > r.top; y -= 12) {
        for (const across of [0.5, 0.3, 0.7]) {
          const x = r.left + r.width * across;
          if (document.elementFromPoint(x, y) === canvas) return { x, y };
        }
      }
      return null;
    });
    expect(from, 'somewhere on the picture to take hold of').not.toBeNull();
    await page.mouse.move(from!.x, from!.y);
    await page.mouse.down();
    await page.mouse.move(from!.x + by, from!.y, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(700);
  }

  /** Look at the names now, and again at each of several turns of the galaxy. */
  async function whole(page: Page, turns: number): Promise<string[]> {
    const cut: string[] = [];
    for (let i = 0; i <= turns; i++) {
      if (i) await turn(page, 110);
      const shown = await names(page);
      expect(shown.length, `names showing, look ${i + 1}`).toBeGreaterThan(3);
      for (const n of shown) if (n.over > 1) cut.push(`look ${i + 1}: "${n.name}" hangs ${n.over}px over the edge`);
    }
    return cut;
  }

  const framing = (page: Page) => page.evaluate(() => (window as unknown as { __galaxy: () => Framing }).__galaxy());

  for (const [screen, size] of [
    ['a 390px phone', { width: 390, height: 844 }],
    ['a 320px phone', { width: 320, height: 720 }],
  ] as const) {
    test(`are whole on ${screen}, however the galaxy is turned, and the galaxy fits the picture`, async ({ page, viewport }) => {
      test.skip((viewport?.width ?? 1280) > 500, 'a phone-width check');
      await galaxy(page, size);
      // It turns by itself; then by hand, a good way round.
      await page.waitForTimeout(1_500);
      expect(await whole(page, 6), 'names cut by the edge of the picture').toEqual([]);
      // "The whole galaxy" is the whole galaxy: the picture reaches past the arms' tips to either
      // side. (Turning it by hand does not move the camera nearer or further.)
      expect((await framing(page)).reach, 'how far the picture reaches to either side of the galaxy’s heart').toBeGreaterThanOrEqual(GALAXY_RADIUS);
    });
  }

  test('are whole on a phone with reduced motion, where the galaxy holds still', async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 1280) > 500, 'a phone-width check');
    await galaxy(page, { width: 390, height: 844 }, { reducedMotion: true });
    expect(await whole(page, 2), 'names cut by the edge of the picture').toEqual([]);
    expect((await framing(page)).reach, 'how far the picture reaches to either side of the galaxy’s heart').toBeGreaterThanOrEqual(GALAXY_RADIUS);

    // The phone turned on its side: the picture is wide now, and the camera comes back to where a
    // wide picture has always seen the galaxy from. Upright again, it stands back again.
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(async () => (await framing(page)).distance, { timeout: 10_000 }).toBeCloseTo(215, 0);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(async () => (await framing(page)).reach, { timeout: 10_000 }).toBeGreaterThanOrEqual(GALAXY_RADIUS);
    await page.locator('.galaxy-stage canvas').scrollIntoViewIfNeeded();
    expect(await whole(page, 1), 'names cut by the edge of the picture, upright again').toEqual([]);
  });

  test('a desktop sees the galaxy from where it always did', async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 1280) <= 500, 'a desktop-width check');
    await galaxy(page, { width: 1366, height: 768 });
    expect(await whole(page, 3), 'names cut by the edge of the picture').toEqual([]);
    expect((await framing(page)).distance, 'the camera stands 215 off, as before').toBeCloseTo(215, 1);
  });
});
