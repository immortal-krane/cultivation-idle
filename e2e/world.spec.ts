import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { TIDE_TURN_LINE } from '../src/data/heavensWill';
import { UPPER_MAP } from '../src/data/upperMap';
import { BELOW_MAP } from '../src/data/belowMap';
import { BEYOND_MAP } from '../src/data/beyondMap';
import { tidesOnDay } from '../src/engine/systems/heavensWill';

// The World: a map, and places that open in front of it.
//
// It was four sidebar entries, then one page of six tabs. Now it is the map and nothing else:
// press a town and it opens in a sheet over the map with its market, kitchen, teahouse and auction
// inside; press anywhere else and the road there is offered; the almanac and the world's events are
// the two buttons in the map's corner.
//
// The things worth guarding are the ones a refactor breaks silently: a venue that is no longer
// reachable, and a rule the engine enforces that the screen never mentions, so the player presses
// a button and nothing happens for no stated reason.

const KEY = 'ascendant-dao:local:0';

function saveIn(regionId: string, stones = 5_000_000): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.map = { ...save.map, regionId, travellingTo: null };
  if (!save.map.visited.includes(regionId)) save.map.visited.push(regionId);
  save.spiritStones = stones;
  save.action = null;
  return JSON.stringify(save);
}

/** Load a save and stand in the game, on whatever page it opens at. */
async function enterGame(page: Page, save: string) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  // Whatever the load opens over the page, one after another: the summary of time away, and a card
  // for any page that has come within reach since the save was made (the Guide, for an older save).
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(400);
    const dialog = page.getByRole('dialog');
    if (!(await dialog.isVisible().catch(() => false))) break;
    await dialog.getByRole('button', { name: 'Close' }).first().click();
  }
}

/** From anywhere in the game, to the World. */
async function toWorld(page: Page) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'The World' }).first().click();
}

async function openWorld(page: Page, save: string) {
  await enterGame(page, save);
  await toWorld(page);
}

/** Open the World, then press a place on the map. */
async function openPlace(page: Page, save: string, name: RegExp) {
  await openWorld(page, save);
  // A phone's map opens close in on the player's town, and its frame cannot be scrolled: as a player
  // would, stand back to reach a place far off.
  const whole = page.getByRole('button', { name: 'See the whole map' });
  if (await whole.count()) await whole.click();
  await page.getByRole('button', { name }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
}

/** Load a save, open the Storage Ring, and select the first thing in it. */
async function openStorage(page: Page, save: string) {
  await openWorld(page, save);
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Storage Ring' }).first().click();
  await page.locator('.bank-slot').first().click();
}

// Your stones, as the top bar holds them for a screen reader ("Spirit stones: 5,000,000"): the World
// page no longer repeats them in its header (2026-11-25). The full number is the top bar's title on the stones.
const stones = (page: Page) => page.locator('.topbar [title^="Spirit stones: "]').first().getAttribute('title');

test.describe('the world', () => {
  test('one sidebar entry, and the page is its map with no tabs', async ({ page }) => {
    await openWorld(page, saveIn('azureFoothills'));
    const nav = page.getByRole('navigation', { name: 'Sections' });
    await expect(nav.getByRole('button', { name: 'The World' })).toBeVisible();
    for (const gone of ['The Region', 'Auction House', 'World Events', 'Almanac']) {
      await expect(nav.getByRole('button', { name: gone, exact: true }), `${gone} is still its own page`).toHaveCount(0);
    }
    await expect(page.getByRole('tablist', { name: 'World sections' }), 'the old tabs are back').toHaveCount(0);
    const map = page.getByRole('group', { name: 'World map' });
    await expect(map.locator('.wm-town')).toHaveCount(16);
    await expect(map.locator('.wm-sect')).toHaveCount(6);
    await expect(map.getByRole('button', { name: /Cloudrest Town.*you are here/ })).toBeVisible();
  });

  test('no name or mark on the map covers another, at any width', async ({ page }) => {
    // Every name is lettered on the painting and sized to the map (2026-10-23, after the painted
    // maps of the genre): the towns' seals and names, the sects' crests and names, the land's own
    // names and the road up. Positions are set by hand (PLACE_LAYOUT, MAP_LANDMARKS), so one moved
    // name can land on another. Every width from a phone to a wide monitor, the whole map in view.
    // Without the zoom's slide, so the marks are measured where they come to rest.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openWorld(page, saveIn('azureFoothills'));
    for (const width of [375, 640, 900, 1280, 1600, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      // A phone's map opens close in, on the player's town.
      const whole = page.getByRole('button', { name: 'See the whole map' });
      await expect(async () => {
        if (await whole.count()) await whole.click();
        await expect(page.locator('.wm-canvas')).toHaveAttribute('style', /scale\(1\)/, { timeout: 1000 });
      }).toPass({ timeout: 10_000 });
      // Measured until the layout has settled at the new width (a fixed wait lost the race once,
      // under a full suite's load, and read marks still where the wider map had put them). A real
      // overlap does not settle away, so it still fails.
      const measure = () => page.evaluate(() => {
        const marks = [...document.querySelectorAll('.wm-emblem, .wm-label, .wm-crest-seal, .wm-sect-name, .wm-landmark, .wm-gate')].map((e) => ({
          who: `${e.closest('.wm-town, .wm-sect')?.getAttribute('aria-label')?.split(',')[0] ?? e.textContent} (${e.className.split(' ')[0]})`,
          // A town's seal and name, or a sect's crest and name, are one mark.
          owner: e.closest('.wm-town, .wm-sect') ?? e,
          r: e.getBoundingClientRect(),
        }));
        const map = document.querySelector('.world-map')!.getBoundingClientRect();
        const clash: string[] = [];
        for (let i = 0; i < marks.length; i++)
          for (let j = i + 1; j < marks.length; j++) {
            const a = marks[i], b = marks[j];
            if (a.owner === b.owner) continue;
            if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) clash.push(`${a.who} / ${b.who}`);
          }
        // Off the painting, or under the buttons in its corner, which sit over whatever is there. A
        // phone's whole map is a hand's width under buttons a finger wide, so there it opens close
        // in (useMapZoom) and the corner is only held clear from a tablet up.
        const corner = document.querySelector('.wm-corner')!.getBoundingClientRect();
        const wide = document.querySelector('.world-map')!.clientWidth >= 600;
        const under = (r: DOMRect) => wide && r.left < corner.right && corner.left < r.right && r.top < corner.bottom && corner.top < r.bottom;
        const off = marks.filter((m) => m.r.left < map.left || m.r.right > map.right || m.r.top < map.top || m.r.bottom > map.bottom || under(m.r)).map((m) => m.who);
        return { marks: marks.length, clash, off };
      });
      // 16 towns and 6 sects (a seal and a name each), the 3 great names of the land, the road up and
      // the Ghost Gate down.
      // A phone's map can close in a moment after it was found whole, which adds the small names: press again.
      await expect.poll(async () => {
        if (await whole.count()) await whole.click({ timeout: 1000 }).catch(() => {});
        return (await measure()).marks;
      }, { message: 'the marks were not found, so this proves nothing' }).toBe(16 * 2 + 6 * 2 + 3 + 2);
      await expect.poll(async () => (await measure()).clash, { message: `marks covering each other at ${width}px`, timeout: 3000 }).toEqual([]);
      await expect.poll(async () => (await measure()).off, { message: `marks off the edge of the map, or under its corner buttons, at ${width}px`, timeout: 3000 }).toEqual([]);
    }
  });

  test('on a phone the map opens close in, on where you stand', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    const save = JSON.parse(saveIn('emberWastes'));
    save.map.visited.push(UPPER_MAP[0].id, BELOW_MAP[0].id, BEYOND_MAP[0].id);
    await openWorld(page, JSON.stringify(save));
    await expect(page.getByRole('button', { name: 'See the whole map' })).toBeVisible();
    const map = await page.locator('.world-map').boundingBox();
    const seal = await page.locator('.wm-place.here .wm-emblem').boundingBox();
    expect(map && seal && seal.x > map.x && seal.x + seal.width < map.x + map.width).toBe(true);
    const tools = (await page.locator('.wm-tools').boundingBox())!;
    expect(tools.y).toBeGreaterThanOrEqual(map!.y + map!.height - 1);
    for (const name of ['The Upper Lands', 'The World Below', 'Beyond the Dao']) {
      await page.getByRole('tab', { name }).click();
      await expect(page.locator('.wm-canvas')).toHaveAttribute('style', /scale\(1\)/);
      await page.getByRole('button', { name: 'Zoom in' }).click();
      await expect(page.getByRole('button', { name: 'See the whole map' })).toBeVisible();
    }
    await page.getByRole('tab', { name: 'The Mortal Lands' }).click();
    await expect(page.locator('.wm-canvas')).toHaveAttribute('style', /scale\(2\)/);
  });

  test('your town opens in front of the map, with a tab for each of its venues', async ({ page }) => {
    await openPlace(page, saveIn('azureFoothills'), /^Cloudrest Town/);
    const sheet = page.getByRole('dialog', { name: 'Cloudrest Town' });
    const venues = sheet.getByRole('tablist', { name: 'Places in Cloudrest Town' });
    for (const v of ['Market', 'Auction', 'Restaurant', 'Teahouse']) await expect(venues.getByRole('tab', { name: new RegExp(v) })).toBeVisible();
    // And the region's painting, as the scene the town sits in (beside the dialog, not inside it).
    await expect(page.locator('.modal-stage .modal-art')).toHaveCount(1);
    // Escape puts you back on the map.
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'World map' })).toBeVisible();
  });

  test("a town's doors sit on its painting, every name whole, and hold still when pressed", async ({ page }) => {
    // The town is a painting now, each door a plaque on its building (data/townView.ts). A pressed
    // button gives way with transform: scale, which replaced the plaque's centring, so it jumped half
    // its size under the cursor and the click missed (Fish, Jade Court Bazaar).
    await openPlace(page, saveIn('azureFoothills'), /^Cloudrest Town/);
    const doors = page.getByRole('tablist', { name: 'Places in Cloudrest Town' }).getByRole('tab');
    await expect(doors).toHaveCount(4);
    // The painting itself: in a narrow card it pans sideways inside its frame (.town-view).
    const view = (await page.locator('.town-canvas').boundingBox())!;
    const shape = await doors.evaluateAll((tabs) =>
      tabs.map((t) => {
        const r = t.getBoundingClientRect();
        // The lines the name itself takes (a phone's door is taller, for the thumb, not wrapped).
        const range = document.createRange();
        range.selectNodeContents(t);
        const lines = new Set([...range.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top)));
        return { name: (t as HTMLElement).innerText, left: r.left, right: r.right, top: r.top, bottom: r.bottom, oneLine: lines.size <= 1 };
      }),
    );
    expect(shape.filter((d) => !d.oneLine).map((d) => d.name), 'names broken onto two lines').toEqual([]);
    const outside = shape.filter((d) => d.left < view.x - 1 || d.right > view.x + view.width + 1 || d.top < view.y - 1 || d.bottom > view.y + view.height + 1);
    expect(outside.map((d) => d.name), 'doors off the painting').toEqual([]);

    for (let i = 0; i < 4; i++) {
      const door = doors.nth(i);
      // Panned to, as a player would, then wholly inside the frame they look through.
      await door.scrollIntoViewIfNeeded();
      const before = (await door.boundingBox())!;
      const frame = (await page.locator('.town-view').boundingBox())!;
      expect(before.x >= frame.x - 1 && before.x + before.width <= frame.x + frame.width + 1, `${await door.innerText()} cannot be brought whole into view`).toBe(true);
      await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
      await page.mouse.down();
      const held = (await door.boundingBox())!;
      // Giving way a little is fine; jumping is not.
      expect(Math.abs(held.x + held.width / 2 - (before.x + before.width / 2)), 'the door moved under the cursor').toBeLessThan(3);
      expect(Math.abs(held.y + held.height / 2 - (before.y + before.height / 2)), 'the door moved under the cursor').toBeLessThan(3);
      await page.mouse.up();
      await expect(door).toHaveAttribute('aria-selected', 'true');
    }
  });

  test('a place is a scene: the painting shown whole, the content a card laid on it', async ({ page }, info) => {
    // It was a faint wash behind a dialog as wide as the painting, so the panels hid most of it.
    await openPlace(page, saveIn('azureFoothills'), /^Cloudrest Town/);
    const sheet = page.getByRole('dialog', { name: 'Cloudrest Town' });
    const art = page.locator('.modal-stage .modal-art');
    const stage = (await page.locator('.modal-stage').boundingBox())!;
    const card = (await sheet.boundingBox())!;
    const painting = (await art.boundingBox())!;
    expect(await art.evaluate((e) => Number(getComputedStyle(e).opacity)), 'the painting is faded').toBe(1);
    if (info.project.name === 'phone') {
      // A band across the top, and the content below it rather than over it.
      expect(painting.height, 'the painting band is too thin to see').toBeGreaterThan(150);
      expect(card.y, 'the content covers the painting').toBeGreaterThanOrEqual(painting.y + painting.height - 1);
    } else {
      expect(card.width / stage.width, 'the content card covers most of the painting').toBeLessThan(0.45);
      expect(stage.width, 'the scene is no wider than the old dialog').toBeGreaterThan(1000);
    }
  });

  test('on a phone, the foot of a short page stays put as the top bar folds', async ({ page }, info) => {
    // Folding the bar measured it before holding its space, so the page was briefly shorter: a scroll
    // at the foot was clamped up by the fold, which read as scrolling up and unfolded the bar again.
    test.skip(info.project.name !== 'phone', 'the bar folds on a phone only');
    await openWorld(page, saveIn('azureFoothills'));
    const app = page.locator('.app');
    // A page a little past the fold's 160px (ui/useCompactTopbar.ts), whatever the World page's own
    // height is now: the case that bounced was a page only just long enough to fold the bar.
    await app.evaluate((e) => {
      const main = e.querySelector('main') as HTMLElement;
      main.style.paddingBottom = `${parseFloat(getComputedStyle(main).paddingBottom) + Math.max(0, 260 - (e.scrollHeight - e.clientHeight))}px`;
    });
    await app.evaluate((e) => e.scrollTo({ top: e.scrollHeight }));
    await page.waitForTimeout(600);
    await expect(page.locator('.topbar')).toHaveClass(/\bcompact\b/);
    const gap = await app.evaluate((e) => e.scrollHeight - e.clientHeight - e.scrollTop);
    expect(gap, 'the page jumped back up from its foot').toBeLessThan(40);
  });

  test('a town scrolls, and stays where the player scrolled it', async ({ page }) => {
    // A town holds a whole market, far taller than the screen. The dialog used to re-run its
    // opening setup on every render — several a second — and each run focused the Close button at
    // the top, which scrolls it into view. So the sheet snapped back to the top a tick after every
    // scroll and nothing below the first screen of a town could be reached.
    await openPlace(page, saveIn('azureFoothills'), /^Cloudrest Town/);
    // The dialog's frame holds still and its body scrolls under the heading (c69efe1).
    const sheet = page.getByRole('dialog', { name: 'Cloudrest Town' }).locator('.modal-body').first();
    const top = () => sheet.evaluate((el) => el.scrollTop);
    const room = await sheet.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(room, 'the town fits on one screen, so this proves nothing').toBeGreaterThan(400);

    const box = (await sheet.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 400);
    await expect.poll(top).toBeGreaterThan(300);
    // Long enough for many game ticks to render.
    await page.waitForTimeout(1500);
    expect(await top(), 'the sheet jumped back to the top on its own').toBeGreaterThan(300);
  });

  test("a town's painting holds its place before it loads, and the town remembers where you looked", async ({ page }, info) => {
    // It had no height until it loaded, so a market already scrolled jumped ~270px when it arrived.
    await page.route('**/towns/**', async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await openPlace(page, saveIn('azureFoothills'), /^Cloudrest Town/);
    const canvas = page.locator('.town-canvas');
    const early = (await canvas.boundingBox())!;
    expect(early.height / early.width, 'the painting has no shape until it loads').toBeCloseTo(1024 / 1536, 2);
    await expect.poll(() => page.locator('.town-view img').evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 15_000 }).toBe(true);
    // A scrollbar arriving with the market may narrow the card by a pixel; the old jump was ~270px.
    expect(Math.abs((await canvas.boundingBox())!.height - early.height), 'the painting changed size as it loaded').toBeLessThan(4);

    // On a phone the town pans; where the player left it is where it opens again.
    test.skip(info.project.name !== 'phone', 'a wide card shows the whole town without panning');
    const frame = page.locator('.town-view');
    const room = await frame.evaluate((e) => e.scrollWidth - e.clientWidth);
    expect(room, 'the town does not pan on a phone, so this proves nothing').toBeGreaterThan(50);
    await frame.evaluate((e) => (e.scrollLeft = e.scrollWidth));
    await page.getByRole('tab', { name: /Teahouse/ }).click();
    const kept = await frame.evaluate((e) => e.scrollLeft);
    expect(kept, 'stepping into a venue panned the town').toBeGreaterThan(room - 5);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.getByRole('button', { name: /^Cloudrest Town/ }).click();
    await expect.poll(() => page.locator('.town-view').evaluate((e) => e.scrollLeft)).toBeGreaterThan(room - 5);
  });

  test('buying takes stones and hands over goods, on screen', async ({ page }) => {
    await openPlace(page, saveIn('azureFoothills'), /^Cloudrest Town/);
    await page.getByRole('searchbox').fill('Minor Healing Pill');
    const row = page.locator('.stall-row').filter({ hasText: 'Minor Healing Pill' }).first();
    await expect(row).toBeVisible();
    const before = await stones(page);
    await row.getByRole('button', { name: /^Buy 1 / }).click();
    await expect.poll(() => stones(page)).not.toBe(before);
  });

  test('the market is where goods are sold', async ({ page }) => {
    await openPlace(page, saveIn('azureFoothills'), /^Cloudrest Town/);
    await page.getByRole('tab', { name: 'Sell what you carry' }).click();
    const first = page.locator('.stall-row').first();
    await expect(first).toBeVisible();
    const before = await stones(page);
    // The item, followed by name: after a sale the list re-sorts by what each stack is worth.
    const opener = first.getByRole('button', { name: /: choose how many$/ });
    const name = (await opener.getAttribute('aria-label'))!.replace(/^Sell (.+): choose how many$/, '$1');
    const row = page.locator('.stall-row').filter({ has: page.getByRole('button', { name: `Sell ${name}: choose how many` }) });
    // The count as shown: "×90 held", or "×4.0K held" for a big stack, which is only read as "more than three".
    const shown = await row.locator('.sell-held').innerText();
    const held = /[KMB]/.test(shown) ? Infinity : Number(shown.replace(/[^\d]/g, ''));
    // How many is picked on a slider (or typed beside it), starting at one.
    await opener.click();
    const count = row.getByRole('spinbutton');
    await expect(count).toHaveValue('1');
    const pick = Math.min(3, held);
    await count.fill(String(pick));
    await row.getByRole('button', { name: new RegExp(`^Sell ${pick} for`) }).click();
    await expect.poll(() => stones(page)).not.toBe(before);
    // Exactly that many left the stack.
    if (pick < held && Number.isFinite(held)) await expect(row.locator('.sell-held')).toHaveText(`×${(held - pick).toLocaleString()} held`);
  });

  test('the auction hall is a venue of the towns that have one', async ({ page }) => {
    await openPlace(page, saveIn('azureFoothills'), /^Cloudrest Town/);
    await page.getByRole('tab', { name: /Auction/ }).click();
    await expect(page.getByRole('heading', { name: 'You are not in the hall' })).toHaveCount(0);
  });

  test('a village has fewer doors than a town', async ({ page }) => {
    await openPlace(page, saveIn('venomJungle'), /^Nineleaf Camp/);
    const venues = page.getByRole('tablist', { name: 'Places in Nineleaf Camp' });
    await expect(venues.getByRole('tab')).toHaveCount(2); // a market and a kitchen
    await expect(venues.getByRole('tab', { name: /Teahouse|Auction/ })).toHaveCount(0);
  });

  test('the wilderness says it is empty instead of showing shut doors', async ({ page }) => {
    await openPlace(page, saveIn('soulValley'), /^Valley of Wailing Souls/);
    await expect(page.getByText('Nobody lives here')).toBeVisible();
    await expect(page.getByRole('tab', { name: /Market/ })).toHaveCount(0);
  });

  test('a town you are not in shows what it has, shut, and offers the road', async ({ page }) => {
    await openPlace(page, saveIn('azureFoothills'), /^Red Dust City/);
    await expect(page.getByRole('tablist', { name: /Places in/ })).toHaveCount(0);
    await expect(page.getByText('Travel there to use them.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Travel here' })).toBeEnabled();
  });

  test('a road that does not exist is refused with the reason on screen', async ({ page }) => {
    await openPlace(page, saveIn('azureFoothills'), /^Tidewatch Harbour/);
    await expect(page.getByRole('button', { name: 'Travel here' })).toHaveCount(0);
    await expect(page.getByText(/No road runs straight there/)).toBeVisible();
  });

  test('setting out from a place puts you on the road, and the map shows it', async ({ page }) => {
    await openPlace(page, saveIn('azureFoothills'), /^Red Dust City/);
    await page.getByRole('button', { name: 'Travel here' }).click();
    await page.getByRole('button', { name: 'Set out' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByText(/On the road to/).first()).toBeVisible();
    await expect(page.locator('.wm-road.walking')).toHaveCount(1);
  });

  test('a sect on the map leads to the sects', async ({ page }) => {
    await openPlace(page, saveIn('azureFoothills'), /Azure Cloud Sword Sect, a sect/);
    await page.getByRole('button', { name: 'Visit the sects' }).click();
    await expect(page.getByRole('heading', { name: /^Sects?$/ }).first()).toBeVisible();
  });

  test('the world events open in Combat from the corner of the map, and the almanac is not there', async ({ page }) => {
    await openWorld(page, saveIn('azureFoothills'));
    await expect(page.getByRole('button', { name: /Almanac/ }), 'the almanac moved to the Character page').toHaveCount(0);
    // World events live in Combat (roadmap stage 38): the map's button opens that section.
    await page.getByRole('button', { name: /World Events/ }).click();
    await expect(page.getByRole('tablist', { name: 'World events' })).toBeVisible();
    await expect(page.getByRole('tab', { name: /World Events/ })).toHaveAttribute('aria-selected', 'true');
  });

  test('the almanac is a tab on the Character page, with the day and its tasks', async ({ page }) => {
    await openWorld(page, saveIn('azureFoothills'));
    const menu = page.getByRole('button', { name: 'Open menu' });
    if (await menu.isVisible()) await menu.click();
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Character' }).first().click();
    await page.getByRole('tab', { name: 'Almanac' }).click();
    await expect(page.getByRole('heading', { name: 'Daily Cultivation Tasks' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Today: / })).toBeVisible();
  });

  test('the storage ring does not sell, and says where to', async ({ page }) => {
    await openStorage(page, saveIn('azureFoothills'));
    await expect(page.getByRole('button', { name: /^Sell/ })).toHaveCount(0);
    await expect(page.getByText('Sell at a market, under The World.')).toBeVisible();
  });
});

// Heaven's Will (ui/HeavensWill.tsx): when a tide has just begun, a seal is stamped on the map for six
// seconds, or until it is pressed. It was drawn inside the map's own layer, so it grew and moved
// with the land: a phone opens the map close in on the player's town, and there the seal was twice
// its size, over the right half of the map and cut off mid-word by the frame (AD-0074, 2026-11-26).
test.describe('the seal stamped when a tide begins', () => {
  const DAY_MS = 86_400_000;

  /**
   * Noon on a day well inside two tides at once, after the save was made: the tides follow the real
   * calendar. Two, because that is the tallest the stamp gets (a line for each), and what a player
   * who has not opened the map for some days is shown.
   */
  function tideNoon(save: { lastUpdate: number }): number {
    const from = Math.floor(save.lastUpdate / DAY_MS) + 2;
    const held = (d: number) => tidesOnDay(d).map((t) => t.key);
    for (let day = from; day < from + 240; day++) {
      // The same two the day before and the day after, so no time zone can step out of them.
      const both = held(day).filter((k) => held(day - 1).includes(k) && held(day + 1).includes(k));
      if (both.length === 2) {
        const u = new Date(day * DAY_MS);
        return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), 12).getTime();
      }
    }
    throw new Error('no day with two tides in the next 240');
  }

  /**
   * The World, on a day when two tides have just begun (to this save), with the clock stopped as the
   * map opens: the six seconds then pass only when the test says so, however slow the machine.
   */
  async function openAtTheTurn(page: Page) {
    const save = JSON.parse(saveIn('azureFoothills'));
    const noon = tideNoon(save);
    save.lastUpdate = noon - 1_000;
    save.heaven = { ...save.heaven, tides: [], seen: [] };
    // Without the stamp's own press-down or the map's slide: everything is measured at rest.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install({ time: noon });
    await enterGame(page, JSON.stringify(save));
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1_500);
    await toWorld(page);
    const stamp = page.getByRole('button', { name: new RegExp(TIDE_TURN_LINE) });
    // The World is a download of its own (ui/lazyPart.tsx), and React holds it back a moment by the clock
    // stopped here: let time on in small steps until it is drawn. The six seconds start only then.
    await expect(async () => {
      await page.clock.runFor(100);
      await expect(stamp).toBeVisible({ timeout: 250 });
    }).toPass({ timeout: 15_000 });
    await expect(stamp.locator('.text-sm'), 'a line for each of the two tides').toHaveCount(2);
    return stamp;
  }

  /** The stamp as drawn: its box, the box it was laid out in, its seal, the map's frame, and what lies over it. */
  async function measure(page: Page) {
    return page.evaluate(() => {
      const stamp = document.querySelector('.tide-stamp') as HTMLElement;
      const seal = stamp.querySelector('.tide-seal') as HTMLElement;
      const map = document.querySelector('.world-map') as HTMLElement;
      // Mid-screen, clear of the bars at the top and the foot of the page.
      map.scrollIntoView({ block: 'center' });
      const frame = map.getBoundingClientRect();
      const r = stamp.getBoundingClientRect();
      const points = [
        [r.left + 4, r.top + 4],
        [r.right - 4, r.top + 4],
        [r.left + 4, r.bottom - 4],
        [r.right - 4, r.bottom - 4],
        [(r.left + r.right) / 2, (r.top + r.bottom) / 2],
      ];
      const over = points
        .map(([x, y]) => document.elementFromPoint(x, y))
        .filter((el) => !stamp.contains(el))
        .map((el) => (el ? `<${el.tagName.toLowerCase()} class="${String(el.className)}">` : 'off the screen'));
      return {
        covered: [...new Set(over)],
        left: r.left - frame.left,
        top: r.top - frame.top,
        right: frame.right - r.right,
        bottom: frame.bottom - r.bottom,
        width: r.width,
        laidOut: stamp.offsetWidth,
        seal: seal.offsetWidth,
        words: parseFloat(getComputedStyle(stamp.querySelector('strong')!).fontSize),
        land: getComputedStyle(document.querySelector('.wm-canvas')!).transform,
      };
    });
  }

  function expectWhole(m: Awaited<ReturnType<typeof measure>>, when: string) {
    expect(Math.abs(m.width - m.laidOut), `${when}: the stamp is drawn at the size it was laid out, not the map's`).toBeLessThanOrEqual(1);
    expect(m.seal, `${when}: its seal`).toBe(44);
    expect(m.words, `${when}: its words`).toBeLessThanOrEqual(18);
    for (const side of ['left', 'top', 'right', 'bottom'] as const) {
      expect(m[side], `${when}: its ${side} edge is inside the map's frame`).toBeGreaterThanOrEqual(0);
    }
    expect(m.covered, `${when}: nothing lies over it, the map's own buttons least of all`).toEqual([]);
  }

  for (const [screen, size] of [
    ['a 390px phone', { width: 390, height: 844 }],
    ['a 320px phone', { width: 320, height: 720 }],
    ['a desktop', { width: 1366, height: 768 }],
  ] as const) {
    test(`keeps its own size and stays whole in the frame, however close the map is: ${screen}`, async ({ page, viewport }) => {
      // Each screen in the project made for it: the phone's has a finger, the desktop's a mouse.
      test.skip(((viewport?.width ?? 1280) <= 500) !== (size.width <= 500), 'the other project measures this screen');
      await page.setViewportSize(size);
      const stamp = await openAtTheTurn(page);
      // A phone's menu slides away across the map as the page opens: measured once it has gone.
      await expect.poll(async () => (await measure(page)).covered, { timeout: 5_000 }).toEqual([]);
      const first = await measure(page);
      expectWhole(first, 'as the map opens');
      expect(Math.abs(first.left - first.right), 'it lies in the middle of the map').toBeLessThanOrEqual(1);

      // Closer in, then the land dragged aside: the stamp belongs to the frame, and stays put.
      // By the wheel, not the map's zoom buttons: on the narrowest phone a stamp with two tides on
      // it is as tall as the map, and lies over those buttons until it is put away.
      const frame = (await page.locator('.world-map').boundingBox())!;
      await page.mouse.move(frame.x + frame.width * 0.3, frame.y + frame.height * 0.85);
      for (let i = 0; i < 3; i++) await page.mouse.wheel(0, -120);
      await expect.poll(async () => (await measure(page)).land, 'the map did zoom').not.toBe(first.land);
      const close = await measure(page);
      expectWhole(close, 'zoomed in');
      await page.mouse.down();
      await page.mouse.move(frame.x + frame.width * 0.3 + 40, frame.y + frame.height * 0.85 - 30, { steps: 6 });
      await page.mouse.up();
      const moved = await measure(page);
      expect(moved.land, 'the map did move').not.toBe(close.land);
      expectWhole(moved, 'dragged aside');
      expect([Math.round(moved.left), Math.round(moved.top)], 'the stamp did not move with the land').toEqual([Math.round(first.left), Math.round(first.top)]);

      // It says how to put it away, and a press does. (A drag's own click is swallowed for a moment.)
      await expect(stamp).toContainText('Press to put this away');
      await page.clock.runFor(400);
      await stamp.click();
      await expect(stamp).toHaveCount(0);
    });
  }

  test('puts itself away after six seconds, and not before', async ({ page }) => {
    const stamp = await openAtTheTurn(page);
    await page.clock.runFor(5_500);
    await expect(stamp).toBeVisible();
    await page.clock.runFor(1_000);
    await expect(stamp).toHaveCount(0);
    // The tide's colour stays on the land after its seal has gone.
    await expect(page.locator('.wm-canvas .map-tide').first()).toBeAttached();
  });
});

// Asked for by players (2026-11-18): whether a land's king is down, which an achievement counts,
// and whether its wandering cultivator is out today, both beside what walking it has turned up.
test("a place says whether its king is slain and whether today's wanderer is out", async ({ page }) => {
  const save = JSON.parse(saveIn('azureFoothills'));
  save.stats = { ...save.stats, hunted_moonshadowWolfKing: 1 };
  await openPlace(page, JSON.stringify(save), /^Cloudrest Town/);
  await expect(page.getByText(/· ✓ slain on foot$/)).toBeVisible();
  await expect(page.getByText(/^(Nobody out in the wilds today|A wandering cultivator is out in the wilds today|You met today’s wanderer)$/)).toBeVisible();
});

test('items already in the codex carry a tick in the market, when the player asks for it', async ({ page }) => {
  await page.addInitScript(() => {
    const k = 'ascendant-dao:settings:v1';
    const was = JSON.parse(localStorage.getItem(k) ?? '{}');
    localStorage.setItem(k, JSON.stringify({ ...was, codexTick: true }));
  });
  await openPlace(page, saveIn('azureFoothills'), /^Cloudrest Town/);
  await page.getByRole('tablist', { name: 'Places in Cloudrest Town' }).getByRole('tab', { name: /Market/ }).click();
  await expect(page.locator('.codex-tick').first()).toBeVisible();
});
