import { expect, test } from '@playwright/test';
import { openWorld, walk } from './walking';

// The look of the walking mode (docs/M19_SPEC.md, M19.7): the hour's light, the weather, the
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
