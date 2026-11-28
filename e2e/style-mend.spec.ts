import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The game with no styling (2026-11-26, docs/SPEC.md): the live site answered the stylesheet's
// address with the home page, and that answer was kept where a reload cannot reach: at Cloudflare,
// in the browser's own store, and in the offline worker's store. A browser refuses a web page as a
// stylesheet, so the whole game ran unstyled on every page, for two players, until a new release.
//
// These put that wrong answer back in each place and watch the game mend itself (ui/pwa/styleMend.ts):
// it fetches the stylesheet again under a fresh address, applies it, says one line, and puts the
// good copy back in the offline worker's store so the next load is right by itself. And it never
// touches a save: a player cannot be told to clear site data, because device-only saves live there.

const KEY = 'ascendant-dao:local:0';
const SETTINGS = 'ascendant-dao:settings:v1';
const SAID = /styling did not load, so it was fetched again/;

/** The synthetic save, put in once (not on every load, so a later load can be compared with it). */
async function seed(page: Page) {
  await page.goto('/');
  await page.evaluate(
    ([k, v, sk]) => {
      localStorage.setItem(k, v);
      localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
    },
    [KEY, readFileSync('e2e/.shot-save.json', 'utf8'), SETTINGS] as const,
  );
}

/** True when the game's stylesheet applied: it sets this on the root, and paints the page dark. */
const styled = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() !== '' && getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)');

const everythingStored = (page: Page) => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));

const stylesheet = (page: Page) => page.evaluate(() => document.querySelector<HTMLLinkElement>('link[rel="stylesheet"][href*="/assets/"]')!.href.split('?')[0]);

/** What the offline worker's store holds for an address: its type, or null when it holds nothing. */
const workerHolds = (page: Page, href: string) =>
  page.evaluate(async (address) => {
    for (const name of await caches.keys()) {
      if (!name.startsWith('workbox-precache')) continue;
      const kept = await (await caches.open(name)).match(address);
      if (kept) return kept.headers.get('content-type');
    }
    return null;
  }, href);

/** The home page, as "200 OK", for a stylesheet's plain address: what the live site answered. */
async function answerWithTheHomePage(page: Page, alsoTheFreshAddress = false) {
  await page.route(
    (url) => url.pathname.startsWith('/assets/') && url.pathname.endsWith('.css') && (alsoTheFreshAddress || !url.searchParams.has('mend')),
    // With the header the live site puts on every answer (public/_headers): under nosniff the
    // browser keeps a stylesheet object for the refused file but will not let its rules be read, and
    // the mend once took that for another site's stylesheet and did nothing (AD-0136).
    (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', headers: { 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' }, body: '<!doctype html><html><body><div id="root"></div></body></html>' }),
  );
}

test.describe('a stylesheet that did not apply', () => {
  test('the offline worker’s store holds the home page as the stylesheet: the game mends it, and the next load is right by itself', async ({ page: firstTab, context }) => {
    const refused: string[] = [];
    const mends: string[] = [];
    const listen = (tab: Page) => {
      // The fault as the browser meets it: the stylesheet's own address, answered with a web page.
      // Under nosniff the browser drops such an answer before it counts as one, so a failed request
      // for that address is the same fault.
      const plainSheet = (address: string) => {
        const url = new URL(address);
        return url.pathname.endsWith('.css') && !url.search;
      };
      tab.on('response', (res) => {
        if (plainSheet(res.url()) && /^text\/html/.test(res.headers()['content-type'] ?? '')) refused.push(res.url());
      });
      tab.on('requestfailed', (req) => {
        if (plainSheet(req.url())) refused.push(req.url());
      });
      tab.on('request', (req) => {
        if (new URL(req.url()).searchParams.has('mend')) mends.push(req.url());
      });
    };
    let page = firstTab;
    listen(page);

    await seed(page);
    // The offline worker installs on the first load and answers for the page from the second.
    await page.evaluate(() => navigator.serviceWorker.ready);
    const css = await stylesheet(page);
    await expect.poll(() => workerHolds(page, css), { timeout: 60_000 }).toMatch(/^text\/css/);
    await page.reload();
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
    expect(await styled(page)).toBe(true);
    await page.waitForTimeout(1500);
    const first = await everythingStored(page);

    // What an ordinary load changes in storage, so only the mend's own doing is judged below.
    await page.reload();
    await page.waitForTimeout(1500);
    const second = await everythingStored(page);
    expect(mends, 'a healthy load fetches nothing again').toEqual([]);
    expect(refused).toEqual([]);

    // The wrong copy, where the live fault left it.
    await page.evaluate(async (address) => {
      const home = new Response('<!doctype html><html><body><div id="root"></div></body></html>', {
        status: 200,
        // As the live site sent it, nosniff included (see answerWithTheHomePage).
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
      });
      for (const name of await caches.keys()) {
        if (name.startsWith('workbox-precache')) await (await caches.open(name)).put(address, home.clone());
      }
    }, css);
    expect(await workerHolds(page, css)).toMatch(/^text\/html/);

    // A new tab, as when the player next opens the game: a reload in the same tab is handed the
    // stylesheet that tab still has in memory, and never asks the offline worker for it.
    await page.close();
    page = await context.newPage();
    listen(page);
    await page.goto('/');
    // The fault really happened on this load: the offline worker handed over a web page as the stylesheet...
    await expect.poll(() => refused, { timeout: 30_000 }).toEqual([css]);
    // ...and the game fetched it again, applied it, and said so in one line.
    await expect.poll(() => styled(page), { timeout: 30_000 }).toBe(true);
    await expect(page.getByRole('status').filter({ hasText: SAID })).toBeVisible();
    // One fresh address (asked for once to check it, once to apply it), for the same file.
    expect(new Set(mends).size).toBe(1);
    expect(new URL(mends[0]).pathname).toBe(new URL(css).pathname);
    // The good copy is back where the offline worker keeps it.
    await expect.poll(() => workerHolds(page, css)).toMatch(/^text\/css/);

    // No save and no setting was touched: storage is what an ordinary load leaves.
    await page.waitForTimeout(1500);
    const afterMend = await everythingStored(page);
    expect(Object.keys(afterMend).sort()).toEqual(Object.keys(second).sort());
    expect(afterMend[KEY], 'the save itself').toBe(first[KEY]);
    for (const key of Object.keys(second)) {
      if (first[key] === second[key]) expect(afterMend[key], `stored under ${key}`).toBe(second[key]);
    }

    // The next time the game is opened it is styled, with nothing to mend.
    refused.length = 0;
    mends.length = 0;
    await page.close();
    page = await context.newPage();
    listen(page);
    await page.goto('/');
    await expect.poll(() => styled(page)).toBe(true);
    await page.waitForTimeout(1500);
    expect(refused).toEqual([]);
    expect(mends).toEqual([]);
    await expect(page.getByRole('status').filter({ hasText: SAID })).toHaveCount(0);
    expect((await everythingStored(page))[KEY]).toBe(first[KEY]);
  });

  test.describe('with no offline worker', () => {
    test.use({ serviceWorkers: 'block' });

    test('the browser or Cloudflare holds the wrong copy: the game still mends itself', async ({ page }) => {
      await seed(page);
      const before = await everythingStored(page);
      await answerWithTheHomePage(page);
      const mends: string[] = [];
      page.on('request', (req) => {
        if (new URL(req.url()).searchParams.has('mend')) mends.push(req.url());
      });

      await page.reload();
      await expect.poll(() => styled(page), { timeout: 30_000 }).toBe(true);
      await expect(page.getByRole('status').filter({ hasText: SAID })).toBeVisible();
      expect(new Set(mends).size).toBe(1);
      await expect(page.locator('#style-help')).toHaveCount(0);
      expect((await everythingStored(page))[KEY]).toBe(before[KEY]);
    });

    test('the fresh copy is wrong too: one plain line says so, and the save is left alone', async ({ page }) => {
      await seed(page);
      const before = await everythingStored(page);
      await answerWithTheHomePage(page, true);

      await page.reload();
      const help = page.locator('#style-help');
      await expect(help).toBeVisible({ timeout: 30_000 });
      // In sight wherever the long unstyled page has been scrolled to (the title's button takes the focus).
      await expect(help).toBeInViewport();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(help).toBeInViewport();
      // All of it, on a phone too: the unstyled paintings make the page far wider than the screen.
      const box = (await help.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
      await expect(help).toContainText('Your save is safe');
      await expect(help.getByRole('link', { name: 'Reload the game' })).toBeVisible();
      // Never the advice that would delete a device-only save.
      await expect(help).not.toContainText(/clear|site data|cookies/i);
      expect(await styled(page)).toBe(false);
      await expect(page.getByRole('status').filter({ hasText: SAID })).toHaveCount(0);
      expect((await everythingStored(page))[KEY]).toBe(before[KEY]);
    });
  });
});
