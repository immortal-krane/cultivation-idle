import { expect, test } from '@playwright/test';
import { openWorld, walk } from './walking';

// The shipped 3D models really load (docs/SPEC.md, "The models that never arrived").
//
// The first build of the 3D pass shipped textures whose decoder the live site's security policy
// blocks. It failed where nothing heard it, every model waited forever, and players saw only the
// game's stand-in figures and the beasts' shadows; every test passed, because they ran with no
// policy at all. Now the preview serves the live policy (vite.config.ts, livePolicy), every model
// load is counted (world3d/gltf.ts, modelLoads), and this checks that the walk's models arrive.

interface Loads { loaded: string[]; failed: { url: string; why: string }[] }

const loads = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { __models?: Loads }).__models ?? { loaded: [], failed: [] });

test.describe('the 3D models', () => {
  // The scene draws in software here (see e2e/walk.spec.ts).
  test.describe.configure({ timeout: 240_000 });

  test('the player, the townsfolk and the beasts load under the live security policy, and none fails', async ({ page }) => {
    const blocked: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error' && /Content Security Policy|\[model\]/i.test(m.text())) blocked.push(m.text());
    });
    await openWorld(page);
    await walk(page);
    await expect
      .poll(async () => {
        const { loaded } = await loads(page);
        return {
          player: loaded.some((u) => /player-(male|female)/.test(u)),
          // The built game names its files without their folders, so: two models besides the player.
          others: loaded.filter((u) => !/player-(male|female)/.test(u)).length >= 2,
        };
      }, { timeout: 180_000, message: 'the walk’s models did not arrive' })
      .toEqual({ player: true, others: true });
    const { failed } = await loads(page);
    expect(failed, 'a model failed to load').toEqual([]);
    expect(blocked, 'the security policy blocked something, or a model failed').toEqual([]);
  });
});
