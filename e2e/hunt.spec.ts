import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { MONSTERS } from '../src/data/combat';
import { openWorld, walk, WCAG } from './walking';

// The 3D scene draws in software here (see e2e/walk.spec.ts): two minutes a test.
test.describe.configure({ timeout: 120_000 });

// Hunting by hand (docs/SPEC.md (M19), M19.6): the region's monsters roam its hunting grounds, and
// what is in reach can be struck down with the keyboard or a click. How the herd moves and dodging
// are src/world3d/herd.test.ts; that a kill pays as an idle kill does is src/engine/hunt.test.ts.

interface FoeView { uid: number; monsterId: string; x: number; z: number; hp: number; mode: string }

/** The live foes of the region, read from the page. */
const foes = (page: Page) =>
  page.evaluate(() => {
    const field = (window as unknown as { __hunt: { herds: { ground: { id: string }; foes: FoeView[] }[] } }).__hunt;
    return field.herds.flatMap((h) => h.foes.filter((f) => f.mode !== 'dead').map((f) => ({ ground: h.ground.id, uid: f.uid, monsterId: f.monsterId, x: f.x, z: f.z, hp: f.hp, mode: f.mode })));
  });

/** Stands the figure a step from a foe, facing it (as if walked there). */
async function standBeside(page: Page, uid: number) {
  await page.evaluate((id) => {
    const win = window as unknown as {
      __hunt: { herds: { foes: FoeView[] }[] };
      __walker: { mover: object; ground: { height: (x: number, z: number) => number } };
    };
    const f = win.__hunt.herds.flatMap((h) => h.foes).find((x) => x.uid === id)!;
    const w = win.__walker;
    w.mover = { ...w.mover, x: f.x + 1.2, z: f.z, y: w.ground.height(f.x + 1.2, f.z), vx: 0, vz: 0 };
  }, uid);
}

test.describe('hunting by hand', () => {
  test('the grounds are full of the region’s own monsters', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const all = await foes(page);
    expect(new Set(all.map((f) => f.ground))).toEqual(new Set(['lowerTerraces', 'moonshadowRidge']));
    expect(all.some((f) => f.monsterId === 'moonshadowWolfKing'), 'the king is not in its lair').toBe(true);
    for (const f of all) expect(['spiritRabbit', 'greyWolf', 'greenSerpent', 'ironbackBoar', 'rogueCultivator', 'moonshadowWolfKing']).toContain(f.monsterId);
  });

  test('what is in reach is named, and J strikes it down for what an idle kill pays', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    // Something that stands its ground if the herd has one: a rabbit bolts the moment you are
    // beside it, too fast to read its name off the panel on a loaded machine.
    const near = (await foes(page)).filter((f) => f.ground === 'lowerTerraces');
    const prey = near.find((f) => f.monsterId !== 'spiritRabbit') ?? near[0];
    const name = MONSTERS[prey.monsterId].name;
    const panel = page.getByRole('region', { name: 'In reach' });
    // Strike until it falls: each time, from beside it (it moves, and it may be missed).
    await expect(async () => {
      await standBeside(page, prey.uid);
      await expect(panel).toContainText(name, { timeout: 1000 });
      await page.keyboard.press('KeyJ');
      await expect(page.locator('.walk-toast')).toHaveText(new RegExp(`^${name} falls: \\d+ spirit stones`), { timeout: 1500 });
    }).toPass({ timeout: 40_000 });
    expect((await new AxeBuilder({ page }).include('.walk-mode').withTags(WCAG).analyze()).violations).toEqual([]);
  });

  test('a click on the scene strikes too; a drag only turns the camera', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const stage = page.locator('.walk-stage');
    const box = (await stage.boundingBox())!;
    // Counted rather than timed: a swing is over in 0.3 s, which a loaded machine can miss.
    const swings = () => page.evaluate(() => (window as unknown as { __walker: { swings: number } }).__walker.swings);
    const before = await swings();
    // A drag: no swing.
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    expect(await swings()).toBe(before);
    // A click: a swing, even at the air.
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect.poll(swings).toBe(before + 1);
  });

  test('the map shows the hunting grounds, and what roams them', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    await page.keyboard.press('KeyM');
    const map = page.getByRole('dialog', { name: 'Map of Azure Cloud Foothills' });
    await expect(map.getByRole('heading', { name: 'Hunting grounds' })).toBeVisible();
    await expect(map).toContainText('Moonshadow Ridge');
    await expect(map).toContainText('and its king, Moonshadow Wolf King');
  });
});
