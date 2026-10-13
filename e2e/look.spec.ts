import { expect, test } from '@playwright/test';
import { openWorld, walk } from './walking';

// The 3D scene draws in software here (see e2e/walk.spec.ts): two minutes a test.
test.describe.configure({ timeout: 120_000 });

// The look of the walking mode (docs/SPEC.md (M19), M19.7): the hour's light, the weather, the
// waterfalls and the whole-frame ink pass. How each behaves is src/world3d/sky.test.ts and
// wilds.test.ts; this checks, in a real browser, that all of it compiles and draws without a single
// WebGL or shader error, and that the hour and the weather are said in words as well as shown.

test.describe('the look of a walk', () => {
  for (const region of ['azureFoothills', 'emberWastes', 'leviathanCoast', 'soulValley']) {
    test(`${region}: the light, the weather, the fall and the ink draw without an error`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error' || /Shader Error|WebGLProgram|GL_INVALID/i.test(m.text())) errors.push(m.text());
      });
      page.on('pageerror', (e) => errors.push(e.message));
      await openWorld(page, region);
      const scene = await walk(page, /.+/);
      // Several frames, with the camera turned towards the rim where the fall comes down.
      await page.evaluate(() => {
        const w = (window as unknown as { __walker: { site: { fall: { bearing: number } | null }; orbit: object } }).__walker;
        if (w.site.fall) w.orbit = { ...w.orbit, yaw: w.site.fall.bearing };
      });
      await page.waitForTimeout(1500);
      // The hour and the weather, in words.
      await expect(scene.locator('.walk-hour')).toHaveText(/^[A-Z][a-z]+ · [A-Z][a-z]+ · .{3,}$/);
      expect(errors, 'errors while drawing').toEqual([]);
    });
  }
});

// The camera and the trees (docs/SPEC.md ("The redesign")): in the jungle's close forest the camera used to end
// up inside a crown, or behind a trunk. A tree between the camera and the figure now dissolves, and
// comes back when the way is clear. The rule is src/world3d/clearView.test.ts; this is the real thing.
test('a tree between the camera and the figure dissolves, and comes back', async ({ page }) => {
  await openWorld(page, 'venomJungle');
  await walk(page, /.+/);
  // The forest swaps its drawn trees for its models when they arrive: pick a tree only after that.
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forestSettled?: boolean }).__forestSettled), { timeout: 30_000 }).toBe(true);
  await expect.poll(() => page.evaluate(() => 'placed' in ((window as unknown as { __forest?: object }).__forest ?? {}))).toBe(true);
  type Win = {
    __forest: { placed: { x: number; y: number; z: number }[]; hide: Float32Array };
    __walker: { mover: object; orbit: object; ground: { height: (x: number, z: number) => number } };
  };
  // A tree on open ground: the figure five metres north of it, the camera ten metres south of the
  // figure (yaw 0 looks north), so the tree stands in the middle of the line between them.
  const i = await page.evaluate(() => {
    const w = window as unknown as Win;
    const at = w.__forest.placed.findIndex((t) => Math.abs(t.x) < 80 && Math.abs(t.z) < 80);
    const t = w.__forest.placed[at];
    const g = w.__walker.ground;
    w.__walker.mover = { ...w.__walker.mover, x: t.x, z: t.z + 5, y: g.height(t.x, t.z + 5), vx: 0, vz: 0 };
    w.__walker.orbit = { yaw: 0, pitch: 0.16, distance: 10 };
    return at;
  });
  const hidden = () => page.evaluate((n) => (window as unknown as Win).__forest.hide[n], i);
  // Frames are slow in a full run on a busy machine: room for a few of them.
  await expect.poll(hidden, { timeout: 15_000 }).toBe(1);
  // Walk away from it, and it is back.
  await page.evaluate(() => {
    const w = window as unknown as Win;
    const m = w.__walker.mover as { x: number; z: number };
    w.__walker.mover = { ...m, x: m.x + 30, y: w.__walker.ground.height(m.x + 30, m.z) };
  });
  await expect.poll(hidden, { timeout: 15_000 }).toBe(0);
});

