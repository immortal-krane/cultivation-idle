import { expect, test, type Page } from '@playwright/test';
import { leaveButton, openWorld, where } from './walking';

// Walking in with the world already in place (src/world3d/entry.ts, 2026-12-04): the walk stays
// behind the loading scroll until the player's model, those who walk with them and the town round
// where they arrive have come and been drawn, so the first frame anyone sees is the finished one,
// never the old drawn stand-ins. A model that will not load says which, with Retry and Return.

const SETTINGS = 'ascendant-dao:settings:v1';
const PLAYER = /\/player-(male|female)[^/]*\.glb$/;

interface Wait {
  key: string;
  need: 'need' | 'wait';
  state: 'loading' | 'ready' | 'failed';
}

/** Watches every frame for the walk showing before it is ready: the canvas with nothing over it. */
async function watchForBareFrames(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __bare: number; __entry?: { state: () => { phase: string } } };
    w.__bare = 0;
    const look = () => {
      const open = document.querySelector('.walk-mode');
      if (open && w.__entry && w.__entry.state().phase !== 'shown' && !document.querySelector('.loading-scroll')) w.__bare++;
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
}

const waits = (page: Page) => page.evaluate(() => (window as unknown as { __entry: { items: () => Wait[] } }).__entry.items());

/** A slower connection, as a player's: every model takes its time. */
async function throttle(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: (4 * 1024 * 1024) / 8, uploadThroughput: (1024 * 1024) / 8 });
}

async function lighter(page: Page, on: boolean) {
  await page.addInitScript(([k, v]) => {
    const had = JSON.parse(localStorage.getItem(k) ?? '{}');
    localStorage.setItem(k, JSON.stringify({ ...had, lightWalk: v }));
  }, [SETTINGS, on] as const);
}

test.describe('walking in', () => {
  test.describe.configure({ timeout: 300_000 });
  test.skip(({ isMobile }) => isMobile, 'the loading is the same on a phone; once is enough in software rendering');

  for (const drawing of ['full', 'lighter'] as const) {
    test(`opens on the finished town, never the stand-ins, on a slow connection (${drawing} drawing)`, async ({ page }, info) => {
      await lighter(page, drawing === 'lighter');
      await openWorld(page);
      await throttle(page);
      await watchForBareFrames(page);
      await page.getByRole('button', { name: /^Walk / }).click();
      // Covered from the first moment, and saying how far along it is.
      await expect(page.locator('.loading-scroll')).toBeVisible({ timeout: 45_000 });
      await expect(page.locator('.loading-what')).toContainText(/of \d+/, { timeout: 45_000 });
      await expect(page.locator('.loading-scroll').getByRole('button', { name: 'Return' })).toBeVisible();
      // Shown: the figure can be found, as a player can move it.
      await expect.poll(() => where(page), { timeout: 240_000 }).not.toBeNull();
      await expect(page.locator('.loading-scroll')).toHaveCount(0);
      await page.screenshot({ path: info.outputPath(`first-frame-${drawing}.png`) });
      await info.attach(`first frame, ${drawing} drawing`, { path: info.outputPath(`first-frame-${drawing}.png`), contentType: 'image/png' });
      const list = await waits(page);
      expect(list.filter((w) => w.state !== 'ready'), 'something waited for was not in place when the walk was shown').toEqual([]);
      expect(list.some((w) => w.key.startsWith('player:')), 'the player was not waited for').toBe(true);
      expect(list.filter((w) => w.key.startsWith('building:')).length, 'the town round the gate was not waited for').toBeGreaterThan(3);
      // The trees are the region's models in both drawings: the lighter one has fewer, not older ones.
      expect(list.some((w) => w.key.startsWith('trees:')), 'the trees were not waited for').toBe(true);
      expect(await page.evaluate(() => (window as unknown as { __bare: number }).__bare), 'the walk was seen before it was ready').toBe(0);
    });
  }

  test('a model that will not load says which, Return goes back, and Retry really loads it', async ({ page }) => {
    await openWorld(page);
    const refuse = (route: { abort: () => Promise<void> }) => route.abort();
    await page.route(PLAYER, refuse);
    await page.getByRole('button', { name: /^Walk / }).click();
    const alert = page.getByRole('alert').filter({ hasText: 'would not load' });
    await expect(alert).toBeVisible({ timeout: 120_000 });
    await expect(alert).toContainText('Your figure');
    await expect(alert).toContainText(/player-(male|female)[^ ]*\.glb/);
    // Nothing of the walk can be used meanwhile.
    expect(await where(page)).toBeNull();
    // Return: back to the map.
    await alert.getByRole('button', { name: 'Return' }).click();
    await expect(page.locator('.walk-mode')).toHaveCount(0);
    await expect(page.locator('.loading-scroll')).toHaveCount(0);
    // In again, still failing; then the connection comes back, and Retry fetches it.
    const asked: string[] = [];
    page.on('request', (r) => {
      if (PLAYER.test(new URL(r.url()).pathname)) asked.push(r.url());
    });
    await page.getByRole('button', { name: /^Walk / }).click();
    await expect(alert).toBeVisible({ timeout: 120_000 });
    const before = asked.length;
    await page.unroute(PLAYER, refuse);
    await alert.getByRole('button', { name: 'Retry' }).click();
    await expect.poll(() => where(page), { timeout: 120_000 }).not.toBeNull();
    expect(asked.length, 'Retry did not ask for the model again').toBeGreaterThan(before);
    expect((await waits(page)).find((w) => w.key.startsWith('player:'))?.state).toBe('ready');
  });

  test('walking back in reuses what came, and opens as soon as it is drawn', async ({ page }) => {
    await openWorld(page);
    await page.getByRole('button', { name: /^Walk / }).click();
    await expect.poll(() => where(page), { timeout: 240_000 }).not.toBeNull();
    await (await leaveButton(page)).click();
    await expect(page.locator('.walk-mode')).toHaveCount(0);
    const models: string[] = [];
    page.on('request', (r) => {
      if (/\.glb$/.test(new URL(r.url()).pathname)) models.push(r.url());
    });
    await page.getByRole('button', { name: /^Walk / }).click();
    await expect.poll(() => where(page), { timeout: 120_000 }).not.toBeNull();
    expect(models, 'models were fetched again on the way back in').toEqual([]);
    // Nothing left to wait for once drawn: the scroll gives no wait of its own.
    await expect(page.locator('.loading-scroll')).toHaveCount(0);
  });
});
