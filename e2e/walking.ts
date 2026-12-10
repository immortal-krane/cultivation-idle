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
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  // Whatever the load opens, one after another. The summary of time away can come a moment after
  // the page does (on a slow machine the load itself is a few minutes of the world's time), and
  // dialogs open above the walk, so one left open stands between the figure and every door.
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(400);
    const dialog = page.getByRole('dialog');
    if (!(await dialog.isVisible().catch(() => false))) break;
    // A story scene (the reader) has Later rather than Close.
    await dialog.getByRole('button', { name: /^(Close|Later)$/ }).first().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'The World' }).first().click();
}

export const where = (page: Page) => page.evaluate(() => (window as unknown as { __walk?: Mover }).__walk ?? null);

/**
 * The walking tests wait by the walk's own time, not the wall's.
 *
 * The figure moves by each frame's time, but a frame counts for a quarter second at most
 * (walker.ts, tick), so when the machine is starved and the frames come seconds apart, the figure
 * covers a quarter second's ground a frame however long the wait. Fifteen seconds on the wall clock
 * went by under the full suite's load with a frame or two drawn, and the figure 2.6 of the 4 metres
 * along; and a wait of a second or two for "a few frames" could pass with none drawn at all. So the
 * page adds up the time its frames give the walker, the same way, from nothing at each call.
 */
async function countWalkTime(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __walked: number; __walkedLoop?: number };
    w.__walked = 0;
    if (w.__walkedLoop) return;
    let last = performance.now();
    const count = (now: number) => {
      w.__walked += Math.min(0.25, (now - last) / 1000);
      last = now;
      w.__walkedLoop = requestAnimationFrame(count);
    };
    w.__walkedLoop = requestAnimationFrame(count);
  });
}

/** Polls `read` until `ok`, failing if it is not so after `walkSec` of the walk's time (counted from countWalkTime). */
async function pollWalkTime<T>(page: Page, read: () => Promise<T>, ok: (v: T) => boolean, message: string, walkSec: number, show: (v: T) => string) {
  let seen = { v: undefined as T, walked: 0 };
  // No timeout of its own: on a starved machine the test's own limit is the only one.
  await expect.poll(async () => {
    const v = await read();
    seen = { v, walked: await page.evaluate(() => (window as unknown as { __walked: number }).__walked) };
    return ok(v) || seen.walked > walkSec;
  }, { message: `${message} (the walk drew too few frames to tell)`, timeout: 0 }).toBe(true);
  expect(ok(seen.v), `${message}, in ${seen.walked.toFixed(1)}s of walking (${show(seen.v)})`).toBe(true);
}

/**
 * Does `start` (a key held, a stick pushed, a roll begun) and waits until the figure is where `ok`
 * wants it, failing if it is not there after `walkSec` of the walk's own time: a control that never
 * reaches the scene still fails, after a few seconds of walking, and a slow machine only waits longer.
 */
export async function untilWalked(page: Page, start: () => Promise<unknown>, ok: (m: Mover) => boolean, message: string, walkSec = 5) {
  await countWalkTime(page);
  await start();
  // The walker's own mover, not `where`: that is published a frame later, and after a test has stood
  // the figure somewhere (standOn) it can still say where it was before.
  const mover = () => page.evaluate(() => (window as unknown as { __walker: { mover: Mover } }).__walker.mover);
  await pollWalkTime(page, mover, ok, message, walkSec, (m) => `it stood at x ${m.x.toFixed(1)}, z ${m.z.toFixed(1)}`);
}

/** Waits until what `read` finds is as `ok` wants, failing if it is not after `walkSec` of the walk's own time. */
export async function seenWithin<T>(page: Page, read: () => Promise<T>, ok: (v: T) => boolean, message: string, walkSec = 5) {
  await countWalkTime(page);
  await pollWalkTime(page, read, ok, message, walkSec, (v) => `it was ${JSON.stringify(v)}`);
}

/** Holds `keys` down until the figure is where `ok` wants it (untilWalked), then lets them go. */
export async function holdUntil(page: Page, keys: string[], ok: (m: Mover) => boolean, message: string, walkSec = 5) {
  await untilWalked(page, async () => {
    for (const k of keys) await page.keyboard.down(k);
  }, ok, message, walkSec);
  for (const k of [...keys].reverse()) await page.keyboard.up(k);
}

/** Lets `walkSec` of the walk's own time go by: frames enough for that, however slowly they come. */
export async function walkFor(page: Page, walkSec: number) {
  await countWalkTime(page);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __walked: number }).__walked), { timeout: 0 }).toBeGreaterThan(walkSec);
}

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
  // Shown: the figure's position is published once everything round where you arrive has loaded and
  // a few quiet frames of it have been drawn (entry.ts). Behind the loading scroll that has taken
  // 50-80 s in software rendering, so the shown walk gets 90 s.
  await expect.poll(() => where(page), { timeout: 90_000 }).not.toBeNull();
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

/**
 * Leave, where it is (WalkMode.tsx): the header's button on a computer, inside the menu beside the
 * corner map on a phone. Opens the menu when it is shut.
 */
export async function leaveButton(page: Page) {
  // A phone's Leave is in sight under the menu button too, so no menu need open (the Foundations
  // audit, 8 Dec 2026); the first is that one, the menu's own coming after it.
  return page.getByRole('button', { name: /^Leave/ }).first();
}

/**
 * Into a fight on a phone (touchHud.ts): the figure stands beside a beast of the grounds and strikes
 * it until the cluster turns to its fighting buttons. The beast is made too hardy to fall, so the
 * fight lasts as long as the test needs it.
 */
export async function intoAFight(page: Page) {
  await expect
    .poll(
      async () => {
        await page.evaluate(() => {
          const win = window as unknown as {
            __hunt: { herds: { foes: { uid: number; x: number; z: number; mode: string; monsterId: string; hp: number; maxHp?: number }[] }[] };
            __walker: { mover: object; ground: { height: (x: number, z: number) => number } };
          };
          const foes = win.__hunt.herds.flatMap((h) => h.foes).filter((f) => f.mode !== 'dead' && f.monsterId !== 'spiritRabbit');
          const f = foes.find((x) => x.mode !== 'roam' && x.mode !== 'home') ?? foes[0];
          if (!f) return;
          f.hp = 1e9;
          const w = win.__walker;
          w.mover = { ...w.mover, x: f.x + 1.2, z: f.z, y: w.ground.height(f.x + 1.2, f.z), vx: 0, vz: 0, facing: -Math.PI / 2 };
        });
        await page.getByRole('button', { name: 'Strike', exact: true }).click();
        return page.getByRole('button', { name: 'Roll', exact: true }).isVisible();
      },
      { timeout: 60_000, intervals: [700] },
    )
    .toBe(true);
}
