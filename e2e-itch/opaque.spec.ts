import { expect, test } from '@playwright/test';
import { ITCH_PORT } from '../scripts/e2e-port.mjs';

// itch runs the game in a sandboxed iframe. A sandbox WITHOUT `allow-same-origin` gives the
// document an opaque origin, at which point every request it makes — including ones to its own
// folder — counts as cross-origin. Anything marked `crossorigin` then needs CORS headers back that
// a static host does not send, and the browser silently discards it.
//
// That is what shipped: an empty <div id="root"> on a transparent body, which renders as the
// colour of itch's page and looks exactly like a failed upload. The game worked perfectly in the
// itch desktop app, which has no sandbox, and in a harness that assumed allow-same-origin.
//
// This pins the worst case, so the build has to survive the sandbox whatever itch chooses to set.
const OPAQUE = 'allow-scripts';

test('the bundle loads and paints even from an opaque origin', async ({ page }) => {
  const failed: string[] = [];
  page.on('requestfailed', (r) => failed.push(`${r.url().split('/').pop()} :: ${r.failure()?.errorText}`));

  await page.setContent(
    `<iframe id="f" sandbox="${OPAQUE}" style="width:1280px;height:800px;border:0"
       src="http://127.0.0.1:${ITCH_PORT}/html-classic/2847361/index.html"></iframe>`,
    { waitUntil: 'load' },
  );
  await page.waitForTimeout(3500);

  expect(failed, 'the bundle or the stylesheet was refused').toEqual([]);

  // The origin is opaque, so the frame cannot be scripted from outside. Screenshot it instead:
  // a page that painted nothing is one flat colour and compresses to almost nothing, while the
  // title screen has a gradient sky, mountains and type in it.
  const shot = await page.locator('#f').screenshot();
  expect(shot.byteLength, 'the frame is one flat colour, so nothing rendered').toBeGreaterThan(20_000);
});
