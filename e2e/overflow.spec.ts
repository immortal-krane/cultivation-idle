import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// No page scrolls sideways on a phone.
//
// The report that started this was the Dao Companion page: "a bit cluttered and makes the page
// slidable left and right". One wide element — a row that will not wrap, a fixed-width block — and
// the whole page drifts under the thumb. It is never just one page, so this walks all of them, and
// with every fold open, because the widest thing on a page is usually inside a fold.

const KEY = 'ascendant-dao:local:0';
const SETTINGS = 'ascendant-dao:settings:v1';

function save(): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  return JSON.stringify(s);
}

async function sections(page: Page): Promise<string[]> {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if ((await page.locator('.app.nav-open').count()) === 0 && (await menu.isVisible())) await menu.click();
  const labels = await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item').allInnerTexts();
  return labels.map((t) => t.split(/\r?\n/)[0].trim()).filter(Boolean);
}

/**
 * How far anything sticks out past the page's content box, and the widest thing responsible.
 *
 * Past the CONTENT box, not the viewport. The Dao Companion bug was a 300px column in a 296px
 * grid: at 320px wide the card ran 4px into the page's padding and nothing scrolled yet, so a
 * viewport check passed — and on the reporter's phone, a little narrower or with a larger display
 * size, the same 4px became a page that slid under the thumb. Measuring against the padding edge
 * catches it before it reaches the edge of the screen.
 */
async function sideways(page: Page): Promise<{ over: number; culprit: string }> {
  return page.evaluate(() => {
    const main = document.querySelector('#main') as HTMLElement;
    const box = main.getBoundingClientRect();
    const padRight = parseFloat(getComputedStyle(main).paddingRight) || 0;
    const limit = box.right - padRight + 1;
    let worst: HTMLElement | null = null;
    let worstOver = 0;
    for (const el of main.querySelectorAll<HTMLElement>('*')) {
      // A horizontally scrolling strip is allowed to be wider than the screen: that is what it is for.
      if (el.closest('.tabs, [data-scroll-x]')) continue;
      // Inside a closed fold is not on screen.
      if (el.closest('details:not([open])') && !el.matches('summary, summary *')) continue;
      // Inside an SVG, the SVG clips it: the painted meridian chart is a 1536-unit image of which
      // the body map shows a 496-unit window, and its bounding box reports the whole painting.
      if (el.ownerSVGElement) continue;
      // A full-bleed band (a page's painted header) runs through the padding to the page's own
      // edge on purpose; past that edge is still too wide.
      const edge = el.closest('[data-bleed]') ? box.right + 1 : limit;
      const r = el.getBoundingClientRect();
      // What shows, not what is laid out: a box that clips its contents (the world map, round its
      // drifting mist) is as far as they can reach.
      let right = r.right;
      for (let up = el.parentElement; up && up !== main; up = up.parentElement) {
        if (/hidden|clip/.test(getComputedStyle(up).overflowX)) right = Math.min(right, up.getBoundingClientRect().right);
      }
      if (r.width > 0 && right - edge > worstOver) {
        worstOver = right - edge;
        worst = el;
      }
    }
    const scrolls = Math.max(
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
      main.scrollWidth - main.clientWidth,
    );
    const over = Math.max(scrolls, Math.round(worstOver));
    if (over <= 1) return { over: 0, culprit: '' };
    const describe = (el: HTMLElement | null) =>
      el ? `<${el.tagName.toLowerCase()} class="${String(el.className)}"> "${(el.textContent ?? '').slice(0, 40).replace(/\s+/g, ' ')}"` : '(none found)';
    return { over, culprit: describe(worst) };
  });
}

test.describe('nothing scrolls sideways', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 1280) > 500, 'a phone-width check');

  test('every page fits a 320px phone, with its folds open', async ({ page }) => {
    // The narrowest phone still in common use, and roughly what a 360px phone becomes with its
    // display size turned up. Anything that fits here fits everywhere wider.
    await page.setViewportSize({ width: 320, height: 720 });
    await page.addInitScript(
      ([k, v, sk]) => {
        localStorage.setItem(k, v);
        localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
      },
      [KEY, save(), SETTINGS] as const,
    );
    await page.goto('/');
    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    const away = page.getByRole('dialog');
    if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();

    const wide: string[] = [];
    for (const label of await sections(page)) {
      const menu = page.getByRole('button', { name: 'Open menu' });
      if ((await page.locator('.app.nav-open').count()) === 0 && (await menu.isVisible())) await menu.click();
      await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: label, exact: false }).first().click();
      await page.locator('#main details').evaluateAll((els) => els.forEach((el) => ((el as HTMLDetailsElement).open = true)));
      await page.waitForTimeout(100);
      const { over, culprit } = await sideways(page);
      if (over > 1) wide.push(`${label}: ${over}px too wide, widest is ${culprit}`);
    }
    expect(wide, 'pages that slide left and right on a phone').toEqual([]);
  });

  test('a finger on the top bar scrolls the page, and the bar stays', async ({ page }) => {
    await page.addInitScript(
      ([k, v, sk]) => {
        localStorage.setItem(k, v);
        localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
      },
      [KEY, save(), SETTINGS] as const,
    );
    await page.goto('/');
    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();
    const bar = page.locator('.topbar');
    await expect(bar).toBeVisible({ timeout: 30_000 });
    const away = page.getByRole('dialog');
    if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Continue cultivating' }).click();

    const box = (await bar.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + 12);
    await page.mouse.wheel(0, 400);
    await expect.poll(() => page.locator('.app').evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
    expect((await bar.boundingBox())!.y).toBe(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});
