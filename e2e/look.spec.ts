import { expect, test } from '@playwright/test';
import { openWorld, seenWithin, walk, walkFor } from './walking';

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
      // A second and a half of the walk's own time (walking.ts): on the wall clock it could draw none.
      await walkFor(page, 1.5);
      // The hour and the weather, in words.
      await expect(scene.locator('.walk-hour')).toHaveText(/^[A-Z][a-z]+ · [A-Z][a-z]+ · .{3,}$/);
      expect(errors, 'errors while drawing').toEqual([]);
    });
  }
});

// The mirrored water is out of the ink's depth pass, so the ink drew black lines round legs under it
// (lands audit, stage 7). Whichever water is drawn, something at its level is there for the ink.
test('the ink sees the top of the water, and draws no outlines under it', async ({ page }) => {
  await openWorld(page, 'azureFoothills');
  await walk(page, /.+/);
  type Mesh = { isMesh?: boolean; layers: { mask: number }; position: { y: number }; rotation: { x: number }; geometry: { type: string; parameters: { width: number } } };
  const seen = () =>
    page.evaluate(() => {
      const w = window as unknown as { __three: { scene: { traverse: (f: (o: Mesh) => void) => void } }; __walker: { site: { land: { waterLevel: number } } } };
      const level = w.__walker.site.land.waterLevel;
      let sheets = 0;
      w.__three.scene.traverse((o) => {
        if (o.isMesh && o.layers.mask & 1 && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width > 300 && Math.abs(o.position.y - level) < 0.01 && Math.abs(o.rotation.x + Math.PI / 2) < 0.01) sheets++;
      });
      return sheets;
    });
  await expect.poll(seen).toBeGreaterThan(0);
});

// The camera and the trees (docs/SPEC.md ("The redesign")): in the jungle's close forest the camera used to end
// up inside a crown, or behind a trunk. A tree between the camera and the figure now dissolves, and
// comes back when the way is clear. The rule is src/world3d/clearView.test.ts; this is the real thing.
test('a tree between the camera and the figure dissolves, and comes back', async ({ page }) => {
  await openWorld(page, 'venomJungle');
  await walk(page, /.+/);
  type Forest = { placed: { x: number; y: number; z: number }[]; hide: Float32Array };
  type Win = {
    __forests?: Record<string, Forest>;
    __walker: { mover: object; orbit: object; ground: { height: (x: number, z: number) => number } };
  };
  await expect.poll(() => page.evaluate(() => Object.keys((window as unknown as Win).__forests ?? {}).length)).toBeGreaterThan(0);
  // A tree on open ground: the figure five metres north of it, the camera ten metres south of the
  // figure (yaw 0 looks north), so the tree stands in the middle of the line between them.
  const at = await page.evaluate(() => {
    const w = window as unknown as Win;
    const t = Object.values(w.__forests!).flatMap((f) => f.placed).find((p) => Math.abs(p.x) < 80 && Math.abs(p.z) < 80)!;
    const g = w.__walker.ground;
    w.__walker.mover = { ...w.__walker.mover, x: t.x, z: t.z + 5, y: g.height(t.x, t.z + 5), vx: 0, vz: 0 };
    w.__walker.orbit = { yaw: 0, pitch: 0.16, distance: 10 };
    return { x: t.x, z: t.z };
  });
  // Followed by where it stands: the region's drawn trees may give way to its models meanwhile, and
  // the tree is then in another group, dissolving the same.
  const hidden = () =>
    page.evaluate((p) => {
      for (const f of Object.values((window as unknown as Win).__forests ?? {})) {
        const i = f.placed.findIndex((t) => t.x === p.x && t.z === p.z);
        if (i >= 0) return f.hide[i];
      }
      return -1;
    }, at);
  // Frames are slow in a full run on a busy machine: room for a good many of them, by the walk's own
  // time rather than the wall's (walking.ts), since twenty seconds on the wall clock could draw two.
  await seenWithin(page, hidden, (h) => h === 1, 'the tree between did not dissolve');
  // Walk away from it, and it is back.
  await page.evaluate(() => {
    const w = window as unknown as Win;
    const m = w.__walker.mover as { x: number; z: number };
    w.__walker.mover = { ...m, x: m.x + 30, y: w.__walker.ground.height(m.x + 30, m.z) };
  });
  await seenWithin(page, hidden, (h) => h === 0, 'the tree did not come back');
});

