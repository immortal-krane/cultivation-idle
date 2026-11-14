import { readStory } from '../e2e/story';
import { expect, test, type ConsoleMessage, type FrameLocator, type Page } from '@playwright/test';
import { ITCH_PORT } from '../scripts/e2e-port.mjs';

// The itch build, served the way itch actually serves it: from a numbered subdirectory, inside an
// iframe on someone else's page. Three separate things break under exactly those conditions and
// every one of them looks identical — a black rectangle:
//
//   - an absolute asset path resolves to the root of itch's domain and 404s;
//   - a service worker scoped to "/" cannot control a page served from a subdirectory;
//   - anything that waits on a cloud sign-in never finishes, because there is no account system
//     in this build at all.
//
// None of it reproduces on a dev server at localhost root, which is why it needs its own harness.

const FRAME = '#game';

function game(page: Page): FrameLocator {
  return page.frameLocator(FRAME);
}

test.describe('the itch build, nested and framed', () => {
  test('loads, plays, and keeps a save across a reload', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m: ConsoleMessage) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));

    await page.goto('/');
    const g = game(page);

    // The title screen. With no accounts in this build there is exactly one way in.
    await expect(g.getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });
    const play = g.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    await expect(play).toBeVisible();
    await play.click();

    // Character creation, then into the game proper.
    await expect(g.getByRole('heading', { name: 'Who Are You?' })).toBeVisible({ timeout: 30_000 });

    // The story's opening first, then the detail question and the creation tour (src/ui/Guidance.tsx).
    await readStory(page, g);
    await g.getByRole('button', { name: /^Continue with/ }).click();
    await g.getByRole('button', { name: 'Skip the tour' }).click();
    await g.getByRole('button', { name: /Male/ }).click();
    await g.getByText('Azure Wood Scripture').first().click();
    await g.getByText('Jian Cultivation').first().click();
    await g.getByLabel('Your name').fill('Frame Test');
    await g.getByRole('button', { name: 'Begin cultivating' }).click();
    await expect(g.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });

    // Let it tick and autosave, then reload the whole outer page — iframe and all.
    await page.waitForTimeout(3000);
    await page.reload();
    const g2 = game(page);

    // The main menu comes first (roadmap stage 37), and Continue opens the one save on the device.
    // See resume.spec.ts for the menu on its own; here it just must not get in the way.
    await g2.getByRole('button', { name: 'Continue', exact: true }).click({ timeout: 30_000 });
    //
    // The cultivator must still be there. A save that does not survive a reload is the single
    // worst thing that can happen to an idle game, and the iframe is where storage tends to fail:
    // third-party-cookie rules can make localStorage unavailable to a framed page entirely.
    await expect(g2.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });

    // Read the save itself rather than hunting for the name on screen: the question is whether the
    // framed page can still reach its own storage, and that is answered in storage.
    const saved = await page.frames()[1].evaluate(() => {
      const raw = localStorage.getItem('ascendant-dao:local:0');
      return raw ? (JSON.parse(raw).player?.name ?? null) : null;
    });
    expect(saved, 'the save did not survive a reload inside the frame').toBe('Frame Test');

    expect(errors, 'the framed build logged errors').toEqual([]);
  });

  test('scrolls inside a frame that itch will not let scroll', async ({ page }) => {
    // The harness frame is scrolling="no", as itch's is with "Enable scrollbars" unticked. On a
    // phone that stuck character creation on its first screen: the page now scrolls a box of its
    // own (index.css, .itch-frame).
    await page.goto('/');
    const g = game(page);
    await g.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
    await expect(g.getByRole('heading', { name: 'Who Are You?' })).toBeVisible({ timeout: 30_000 });
    await readStory(page, g);
    await g.getByRole('button', { name: /^Continue with/ }).click();
    await g.getByRole('button', { name: 'Skip the tour' }).click();
    const frame = page.frames()[1];
    expect(await frame.evaluate(() => document.documentElement.classList.contains('itch-frame'))).toBe(true);
    await page.mouse.move(640, 400);
    await page.mouse.wheel(0, 1500);
    await expect.poll(() => frame.evaluate(() => document.getElementById('root')!.scrollTop)).toBeGreaterThan(500);
  });

  test('every asset it asks for is inside its own subdirectory', async ({ page }) => {
    // An absolute path would resolve against the host's root rather than the game's folder. On
    // itch that is a 404 and a black rectangle; here it is a request that escapes the prefix.
    const escaped: string[] = [];
    page.on('request', (r) => {
      const url = new URL(r.url());
      if (url.origin !== `http://127.0.0.1:${ITCH_PORT}`) return;
      if (url.pathname === '/' || url.pathname.startsWith('/html-classic/2847361/')) return;
      escaped.push(url.pathname);
    });
    await page.goto('/');
    await expect(game(page).getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(1500);
    expect(escaped, 'these were fetched from outside the game folder').toEqual([]);
  });

  test('no service worker is registered, because one cannot work here', async ({ page }) => {
    await page.goto('/');
    await expect(game(page).getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(1500);
    const count = await page.evaluate(async () => (await navigator.serviceWorker?.getRegistrations?.())?.length ?? 0);
    expect(count, 'the itch build registered a service worker').toBe(0);
  });
});
