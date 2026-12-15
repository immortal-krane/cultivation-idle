import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// No page scrolls sideways: on a phone, or in a window just wide enough for the sidebar.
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
 *
 * With `chronicle`, that is first written into the Chronicle's line under the page (see LONG_ENTRY).
 */
async function sideways(page: Page, chronicle = ''): Promise<{ over: number; culprit: string }> {
  return page.evaluate((entry) => {
    const lineText = entry ? document.querySelector('.chronicle-line-text') : null;
    if (lineText) lineText.textContent = entry;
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
    const win = document.documentElement.clientWidth;
    const scrolls = Math.max(document.documentElement.scrollWidth - win, main.scrollWidth - main.clientWidth);
    const over = Math.max(scrolls, Math.round(worstOver));
    if (over <= 1) return { over: 0, culprit: '' };
    // Nothing in the page sticks out of it, and the game is still wider than the window: then the
    // page was only carried along. It is the frame round it that will not go narrower: beside the
    // sidebar the top bar and the Chronicle's line share the page's column, and the column is as
    // wide as the least any of them will take. All of them reach equally far past the window, so
    // name the one whose own least width is the greatest: the one doing the holding.
    if (!worst && document.documentElement.scrollWidth - win > 1) {
      let most = 0;
      for (const el of document.querySelectorAll<HTMLElement>('.app > *')) {
        // What is pinned over the game (the painting behind it is, and is wider than the window)
        // can be cut off by the window's edge but cannot hold a column wide.
        if (el === main || /fixed|absolute/.test(getComputedStyle(el).position)) continue;
        if (el.getBoundingClientRect().right - win <= 1) continue;
        const was = el.style.cssText;
        el.style.width = 'min-content';
        el.style.justifySelf = 'start';
        const least = el.getBoundingClientRect().width;
        el.style.cssText = was;
        if (least > most) {
          most = least;
          worst = el;
        }
      }
      // Failing that, whatever outside the page reaches furthest: in the frame's own flow first.
      for (const pinned of worst ? [] : [/fixed|absolute/, /fixed/]) {
        let reach = 1;
        for (const el of document.querySelectorAll<HTMLElement>('.app *')) {
          if (main.contains(el) || pinned.test(getComputedStyle(el).position)) continue;
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.right - win > reach) {
            reach = r.right - win;
            worst = el;
          }
        }
        if (worst) break;
      }
    }
    const describe = (el: HTMLElement | null) =>
      el ? `<${el.tagName.toLowerCase()} class="${String(el.className)}"> "${(el.textContent ?? '').slice(0, 40).replace(/\s+/g, ' ')}"` : '(none found)';
    return { over, culprit: describe(worst) };
  }, chronicle);
}

/** The Chronicle's line with this as its entry: how much of the entry it shows, how long the entry is, and where the line ends. */
async function lineWith(page: Page, entry: string): Promise<{ shown: number; whole: number; right: number }> {
  return page.locator('.chronicle-line-text').evaluate((el, text) => {
    el.textContent = text;
    return { shown: el.clientWidth, whole: el.scrollWidth, right: Math.round(el.getBoundingClientRect().right) };
  }, entry);
}

/**
 * The same save with the top bar as full as it gets: something under way (Stop), the queue stopped
 * with a job still in it (Resume queue), and a story put aside (The story waits).
 */
function busySave(): string {
  const s = JSON.parse(save());
  s.action = { type: 'meditate' };
  s.activityQueue = [{ kind: 'timed', activity: 'temper', sec: 600, spent: 0 }];
  s.story = { ...s.story, aside: true, queue: ['p0'] };
  return JSON.stringify(s);
}

/**
 * An entry for the Chronicle's line under the page, longer than a 1366px window is wide: where the
 * line shows it, it is one unbroken row of words. `sideways` writes it into the line itself, in the
 * same breath as it measures. Putting it in the save does not show it: the game writes newer entries
 * as it loads (an achievement, here), and which one is the latest is the game's to choose. What
 * holds a column wide is how long the words are, not what they say.
 */
const LONG_ENTRY =
  '☯️ You have found Six Paths Reincarnation Flame, rank 7 on the Heavenly Ranking, in the ashes of the furnace at the heart of the Burning Sea, ' +
  'and every sect within a thousand li has heard of it: the Azure Cloud Sword Sect has sent three elders, the Nine Star Formation Pavilion a letter, and the Jade Court a magistrate with a seal.';

/**
 * Into the game on the fixture save, at this window size, with nothing lying over the page.
 * `chronicle` is how the Chronicle sits beside the sidebar: its latest entry in a line under the
 * page, which is what a new player has, or put away behind its seal, which is what these saved
 * settings (older than the choice) are read as when it is left out.
 */
async function enter(page: Page, size: { width: number; height: number }, opts: { json?: string; chronicle?: 'line' | 'column' } = {}): Promise<void> {
  await page.setViewportSize(size);
  await page.addInitScript(
    ([k, v, sk, view]) => {
      localStorage.setItem(k, v);
      localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false, ...(view ? { chronicleView: view } : {}) }));
    },
    [KEY, opts.json ?? save(), SETTINGS, opts.chronicle ?? ''] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
}

/**
 * Every sidebar page in turn, its folds open: the ones that slide sideways, and what holds each wide.
 * With `chronicle`, each is measured with that as the entry in the Chronicle's line.
 */
async function walk(page: Page, chronicle?: string): Promise<string[]> {
  const wide: string[] = [];
  for (const label of await sections(page)) {
    const menu = page.getByRole('button', { name: 'Open menu' });
    if ((await page.locator('.app.nav-open').count()) === 0 && (await menu.isVisible())) await menu.click();
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: label, exact: false }).first().click();
    // The page itself, not the words that hold its place while it is fetched (ui/LazyWait.tsx).
    await expect(page.locator('#main .lazy-wait'), `${label} never arrived`).toHaveCount(0, { timeout: 15_000 });
    await page.locator('#main details').evaluateAll((els) => els.forEach((el) => ((el as HTMLDetailsElement).open = true)));
    await page.waitForTimeout(100);
    const { over, culprit } = await sideways(page, chronicle);
    if (over > 1) wide.push(`${label}: ${over}px too wide, widest is ${culprit}`);
  }
  return wide;
}

// A tablet held upright, and a desktop window dragged narrow.
//
// Past 760px the sidebar sits beside the page, which leaves the page about 550px at these widths:
// narrower than a large phone held sideways, but laid out by the desktop's rules. The 320px walk
// below proves nothing about it (it never sees those rules), and the photographs an outside audit
// took were at 1366 and 390 only. At 768 and 820 every page was about 870px wide and slid left and
// right, and no page was at fault. Two things share the page's column, and a column is as wide as
// the least its contents will take:
//   - the top bar, which in the desktop's two rows would not go narrower than about 650px;
//   - the Chronicle's line under the page, which would not go narrower than its latest entry
//     written out in full. It hid behind the first: these tests' saved settings are older than the
//     line and are read as the Chronicle put away, so it is asked for by name here.
test.describe('nothing scrolls sideways beside the sidebar', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 1280) <= 500, 'a check of the layout with the sidebar beside the page');

  for (const width of [768, 820]) {
    for (const chronicle of ['line', 'column'] as const) {
      test(`every page fits a ${width}px window, its folds open and the Chronicle ${chronicle === 'line' ? 'in a line under the page' : 'put away'}`, async ({ page }) => {
        await enter(page, { width, height: 1024 }, { chronicle });
        // The layout under test: the sidebar beside the page, not the phone's drawer.
        await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden();
        await expect(page.locator('.chronicle-line')).toHaveCount(chronicle === 'line' ? 1 : 0);
        expect(await walk(page, LONG_ENTRY), `pages that slide left and right in a ${width}px window`).toEqual([]);
      });
    }
  }

  // The walks above are an idle cultivator, the bar at its emptiest. Each of these adds a button to
  // it, and in two rows each made the least width it could take wider: with all three a 1024px
  // window slid sideways as well. 768 is the bar in four rows, 1024 in three (layout.css),
  // 1280 and 1366 in two, where a fight's name once folded the queue and the save (2026-12-14).
  for (const width of [768, 1024, 1280, 1366]) {
    test(`the top bar at its fullest fits a ${width}px window`, async ({ page }) => {
      await enter(page, { width, height: 1024 }, { chronicle: 'line', json: busySave() });
      const bar = page.locator('.topbar');
      await expect(bar.getByRole('button', { name: 'Stop', exact: true })).toBeVisible();
      await expect(bar.getByRole('button', { name: /^Resume the queue/ })).toBeVisible();
      await expect(bar.getByRole('button', { name: /The story waits/ })).toBeVisible();
      expect(await sideways(page, LONG_ENTRY)).toEqual({ over: 0, culprit: '' });

      // Fitting is not enough: every part of the bar is whole inside it, and none lies over another.
      const faults = await bar.evaluate((el) => {
        const parts = ['.who', '.vitals', '.topbar-wallet', '.time-widget', '.topbar-goal', '.story-waiting', '.quick-search-button', '.current'];
        const frame = el.getBoundingClientRect();
        const boxes = parts.flatMap((sel) => {
          const part = el.querySelector(sel);
          return part ? [{ sel, r: part.getBoundingClientRect() }] : [];
        });
        const out: string[] = [];
        for (const { sel, r } of boxes) {
          if (r.width < 1 || r.height < 1) out.push(`${sel} has no room at all`);
          if (r.left < frame.left - 0.5 || r.right > frame.right + 0.5) out.push(`${sel} runs out of the bar (${Math.round(r.left)} to ${Math.round(r.right)})`);
        }
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i].r;
            const b = boxes[j].r;
            if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) out.push(`${boxes[i].sel} lies over ${boxes[j].sel}`);
          }
        }
        // A press is its words on one line, not a column of them.
        for (const b of el.querySelectorAll<HTMLElement>('.current button, .story-waiting, .quick-search-button')) {
          if (b.getBoundingClientRect().height > 40) out.push(`"${(b.textContent ?? '').trim()}" is folded onto ${Math.round(b.getBoundingClientRect().height)}px of lines`);
        }
        return out;
      });
      expect(faults, `the top bar in a ${width}px window`).toEqual([]);

      // The Chronicle's line is as wide as the page and no wider, its entry cut short to fit.
      const line = await lineWith(page, LONG_ENTRY);
      expect(line.whole, 'the entry is longer than its line, or this checks nothing').toBeGreaterThan(line.shown);
      expect(line.right).toBeLessThanOrEqual(width);

      // The queue's drawer opens under the bar and inside the window, clear of the button that
      // opened it: the same button puts it away again.
      const opener = bar.getByRole('button', { name: /^Queue: / });
      await opener.click();
      const drawer = page.getByRole('dialog', { name: 'The queue' });
      await expect(drawer).toBeVisible();
      const from = (await bar.boundingBox())!;
      const box = (await drawer.boundingBox())!;
      expect(box.y, 'the drawer starts at the foot of the bar').toBeGreaterThanOrEqual(from.y + from.height);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.y + box.height).toBeLessThanOrEqual(1024);
      await opener.click();
      await expect(drawer).toBeHidden();
    });
  }

  // "Stop early when…" was as wide as its longest drop's name and lay over the card beside it, and a
  // long realm band stuck out of its own (2026-12-14).
  test('every dungeon card holds what is in it, its folds open', async ({ page }) => {
    await enter(page, { width: 1600, height: 900 });
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /^Combat/ }).click();
    await page.getByRole('tab', { name: /Dungeons/ }).click();
    const cards = page.locator('[data-focus^="dungeon:"]');
    await expect(cards.first()).toBeVisible();
    await page.locator('#main details').evaluateAll((els) => els.forEach((el) => ((el as HTMLDetailsElement).open = true)));
    await expect(cards.first().getByLabel('Drop to stop at')).toBeVisible();
    expect(await cards.evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.getAttribute('data-focus')))).toEqual([]);
  });

  // The Chronicle's line again, in a full-size window: an entry longer than the window is cut
  // short there too. Most entries fit at this width, which is how it went unseen.
  test('a long Chronicle entry is cut short in a 1366px window, not the page made wider', async ({ page }) => {
    await enter(page, { width: 1366, height: 768 }, { chronicle: 'line' });
    expect(await sideways(page, LONG_ENTRY)).toEqual({ over: 0, culprit: '' });
    const line = await lineWith(page, LONG_ENTRY);
    expect(line.whole, 'the entry is longer than its line, or this checks nothing').toBeGreaterThan(line.shown);
    expect(line.right).toBeLessThanOrEqual(1366);
  });
});

test.describe('nothing scrolls sideways', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 1280) > 500, 'a phone-width check');

  test('every page fits a 320px phone, with its folds open', async ({ page }) => {
    // The narrowest phone still in common use, and roughly what a 360px phone becomes with its
    // display size turned up. Anything that fits here fits everywhere wider.
    await enter(page, { width: 320, height: 720 });
    expect(await walk(page), 'pages that slide left and right on a phone').toEqual([]);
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
