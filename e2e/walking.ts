import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

// Shared by the walking tests (walk.spec.ts, explore.spec.ts): opening the World page on a known
// save, walking into the region, and standing the figure somewhere as if it had walked there.

const KEY = 'ascendant-dao:local:0';
export const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export interface Mover { x: number; y: number; z: number; grounded: boolean }

export async function openWorld(page: Page, regionId = 'azureFoothills') {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.map = { ...save.map, regionId, travellingTo: null };
  save.action = null;
  // Mid-morning, and no time away: the town keeps the day, and a save left a week ago would open
  // after the day's catch-up at whatever hour that landed on, with half the town gone home.
  // The clock is stamped in the page as it opens, not here: under a full suite's load the page took
  // over a minute to open now and then, and the game took that minute for time away and opened
  // "While you were away" over the walk.
  save.time.worldSec = Math.floor(save.time.worldSec / 240) * 240 + 240 * (10 / 24);
  await page.addInitScript(([k, v]) => {
    const s = JSON.parse(v);
    s.lastUpdate = Date.now();
    localStorage.setItem(k, JSON.stringify(s));
  }, [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: 'Play on this device' });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  // Whatever the load opens, one after another. The summary of time away can come a moment after
  // the page does (on a slow machine the load itself is a few minutes of the world's time), and
  // dialogs open above the walk, so one left open stands between the figure and every door.
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(400);
    const dialog = page.getByRole('dialog');
    if (!(await dialog.isVisible().catch(() => false))) break;
    await dialog.getByRole('button', { name: 'Close' }).first().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'The World' }).first().click();
}

export const where = (page: Page) => page.evaluate(() => (window as unknown as { __walk?: Mover }).__walk ?? null);

/** Puts the figure a step from somebody (as if walked there), and lets them turn to face it. */
export async function standBy(page: Page, id: string) {
  await page.evaluate((who) => {
    const win = window as unknown as {
      __walker: { mover: object; ground: { height: (x: number, z: number) => number } };
      __people: { npcs: { id: string; x: number; z: number }[] };
    };
    const n = win.__people.npcs.find((x) => x.id === who)!;
    const w = win.__walker;
    w.mover = { ...w.mover, x: n.x + 1.4, z: n.z + 0.4, y: w.ground.height(n.x + 1.4, n.z + 0.4), vx: 0, vz: 0 };
  }, id);
}

/** Puts the figure at a door (as if walked there), by the name its prompt uses. */
export async function standAt(page: Page, name: string) {
  await page.evaluate((n) => {
    const w = (window as unknown as { __walker: { site: { doors: { name: string; x: number; z: number }[] }; mover: object; ground: { height: (x: number, z: number) => number } } }).__walker;
    const d = w.site.doors.find((x) => x.name === n)!;
    w.mover = { ...w.mover, x: d.x, z: d.z, y: w.ground.height(d.x, d.z), vx: 0, vz: 0 };
  }, name);
}

/** Opens the walk from the World page; `name` is what the scene is called (its town, or its region). */
export async function walk(page: Page, name: string | RegExp = 'Cloudrest Town') {
  await page.getByRole('button', { name: /^Walk / }).click();
  const scene = page.getByRole('dialog', { name });
  // Opening a walk downloads the 3D code and lays the whole region out before its first frame; in
  // software rendering, beside the rest of the suite, that has taken more than 20s. The walking
  // tests have two minutes each (walk.spec.ts), so the opening gets 45s of them.
  await expect(scene).toBeVisible({ timeout: 45_000 });
  // Drawing: the figure's position is published once the frame loop is running.
  await expect.poll(() => where(page), { timeout: 45_000 }).not.toBeNull();
  return scene;
}


/** Puts the figure at a point (as if walked there). */
export async function standOn(page: Page, x: number, z: number) {
  await page.evaluate(([px, pz]) => {
    const w = (window as unknown as { __walker: { mover: object; ground: { height: (x: number, z: number) => number } } }).__walker;
    w.mover = { ...w.mover, x: px, z: pz, y: w.ground.height(px, pz), vx: 0, vz: 0 };
  }, [x, z] as const);
}

/** What the region's layout says, read from the page: where its finds stand. */
export async function wilds(page: Page) {
  return page.evaluate(() => {
    const site = (window as unknown as { __walker: { site: { spots: { i: number; actionId: string; x: number; z: number }[]; secrets: { id: string; kind: string; x: number; z: number }[]; landmarks: { id: string; name: string; x: number; z: number; r: number }[]; waystones: { to: string; x: number; z: number }[] } } }).__walker.site;
    return { spots: site.spots, secrets: site.secrets, landmarks: site.landmarks, waystones: site.waystones };
  });
}
