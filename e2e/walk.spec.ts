import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { holdUntil, leaveButton, openWorld, standAt, standBy, standOn, untilWalked, walk, walkFor, where, WCAG, type Mover } from './walking';

// Walking a region in third person (docs/SPEC.md (M19), M19.1): the scene opens from the World page,
// the keyboard walks the figure over the land, and Escape brings you back to the map.
//
// The rules themselves (the land, walking, the camera) are unit tests in src/world3d; these check
// the parts only a browser can: that the 3D code is its own download, fetched only when somebody
// walks; that it draws; that the keys reach it; and that it is a proper dialog.

test.describe('walking the world', () => {
  // The 3D scene draws in software here, at three or four frames a second on a 1280-wide desktop
  // page, and the longer walks (a wanderer, a keeper, the market) ran 45-58s of a 60s limit under
  // the full suite's load. A slow machine is not a failure of the walk; two minutes each.
  test.describe.configure({ timeout: 120_000 });
  test('is its own download, fetched only when somebody walks', async ({ page }) => {
    const fetched: string[] = [];
    page.on('request', (r) => fetched.push(r.url()));
    await openWorld(page);
    await expect(page.getByRole('group', { name: 'World map' })).toBeVisible();
    expect(fetched.filter((u) => /WalkMode/.test(u)), 'the 3D code was downloaded before anybody asked to walk').toEqual([]);
    await walk(page);
    expect(fetched.filter((u) => /WalkMode/.test(u)).length, 'the walking mode did not arrive as its own file').toBeGreaterThan(0);
  });

  test('draws the region, and the keys walk the figure over the land', async ({ page }) => {
    // Its walks wait on the frames, however slowly they come (holdUntil, walking.ts): under the
    // full suite's load a frame or two in fifteen seconds has happened, so four minutes.
    test.setTimeout(240_000);
    await openWorld(page);
    const scene = await walk(page);
    await expect(scene.locator('canvas')).toBeVisible();
    // The scene has focus, so the keys move the figure straight away.
    await expect(page.locator('.walk-stage')).toBeFocused();
    // Out on the open ground where you arrive first (in the town, a gate's pillar could stop a
    // strafe, and did, one run in three): Shift and D run the figure to the camera's right.
    // Each key is held until the figure has moved, judged by the walk's own time, not the wall's:
    // with many 3D scenes drawing at once in software the frames come slowly, and how far a second
    // takes you is the unit tests' business (src/world3d); this checks that the keys reach the scene.
    const start = (await where(page))!;
    await holdUntil(page, ['Shift', 'KeyD'], (m) => m.x - start.x > 4, 'D did not walk the figure right');
    const strafed = (await where(page))!;
    // Then W walks it forward: the camera starts behind it looking along -z, up the street.
    await holdUntil(page, ['KeyW'], (m) => strafed.z - m.z > 3, 'W did not walk the figure forward');
    // The last stride may still be settling when the key comes up, and the first sample can land
    // mid-step: on the ground within a little of the walk's time.
    await holdUntil(page, [], (m) => m.grounded, 'the figure is not on the ground');
  });

  test('is a dialog: read out properly, and Escape shuts what is open, then goes back to the map', async ({ page, isMobile }) => {
    await openWorld(page);
    const scene = await walk(page);
    // The list of controls waits behind a button: the phone's menu, a computer's Controls (or ?).
    await scene.getByRole('button', isMobile ? { name: 'Menu', exact: true } : { name: /^Controls/ }).click();
    await expect(scene.getByRole('button', { name: /Leave/ }).first()).toBeVisible();
    await expect(scene.getByRole('complementary', { name: 'Controls' })).toContainText('to walk');
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`), 'the walking mode').toEqual([]);
    // The first Escape shuts the list; the walk is still there.
    await page.keyboard.press('Escape');
    await expect(scene.getByRole('complementary', { name: 'Controls' })).toHaveCount(0);
    await expect(page.locator('.walk-mode')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'World map' })).toBeVisible();
    // Focus goes back to the button that opened it.
    await expect(page.getByRole('button', { name: /^Walk / })).toBeFocused();
  });

  test('on a computer the HUD keeps to its corners: ? lists the controls, the map shuts before the walk, the belt names its arts', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a computer’s keys');
    await openWorld(page);
    const scene = await walk(page);
    const controls = scene.getByRole('complementary', { name: 'Controls' });
    // Folded away until asked for.
    await expect(controls).toHaveCount(0);
    await page.locator('.walk-stage').focus();
    await page.keyboard.press('Shift+Slash');
    await expect(controls).toContainText('for the arts on your belt');
    await expect(controls.getByRole('button', { name: /Lighter drawing/ })).toBeVisible();
    // Space still jumps with it open: the focus is on its heading, not on the drawing's switch.
    const pressed = await controls.getByRole('button', { name: /Lighter drawing/ }).getAttribute('aria-pressed');
    await page.keyboard.press('Space');
    await expect(controls.getByRole('button', { name: /Lighter drawing/ })).toHaveAttribute('aria-pressed', pressed!);
    await page.keyboard.press('Shift+Slash');
    await expect(controls).toHaveCount(0);
    // M opens the map; Escape shuts it, and the walk is still there.
    await page.keyboard.press('KeyM');
    await expect(page.getByRole('dialog')).toHaveCount(2);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(1);
    // The belt: one place for each art, named in full, with its key.
    const belt = scene.getByRole('group', { name: 'Arts on your belt' });
    // Four places that keep their order: each art named in full with its key, the rest standing empty.
    const arts = belt.getByRole('button');
    await expect(arts.first()).toHaveAccessibleName('Cloud-Piercing Thrust, key 1');
    const n = await arts.count();
    expect(n).toBeGreaterThan(0);
    await expect(belt.locator('.walk-dbelt-empty')).toHaveCount(4 - n);
    for (let i = 0; i < n; i++) await expect(arts.nth(i)).toHaveAccessibleName(new RegExp(`, key ${i + 1}$`));
    expect((await new AxeBuilder({ page }).include('.walk-mode').withTags(WCAG).analyze()).violations).toEqual([]);
  });

  test('the town is built: its places are named as you reach them, and its walls are solid', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    // Into the market square: the heads-up display names it.
    await page.evaluate(() => {
      const w = (window as unknown as { __walker: { mover: Mover & object; ground: { height: (x: number, z: number) => number } } }).__walker;
      w.mover = { ...w.mover, x: 0, z: 2, y: w.ground.height(0, 2) };
    });
    await expect(page.locator('.walk-by')).toHaveText('Cloudrest Town Market');
    // Walk west into a shophouse: the figure stops at the wall rather than going in. The village is
    // laid out from the map (site.ts, TOWN_PLAN), so the house is found in the layout, not at a
    // fixed place: the pair of shophouses west of the square stands square to the lane, and the
    // figure starts six metres out from the first one's front, in line with its middle.
    const front = await page.evaluate(() => {
      const w = (window as unknown as { __walker: { mover: Mover & object; orbit: object; ground: { height: (x: number, z: number) => number }; site: { pieces: { model?: string; x: number; z: number }[]; solids: { x: number; z: number; hw: number; hd: number; rot: number }[] } } }).__walker;
      const house = w.site.pieces.find((p) => p.model === 'shophouse' && p.x < 0)!;
      // Its solid footprint, and how far that reaches east of its centre, turned as it stands.
      const solid = w.site.solids.find((s) => Math.hypot(s.x - house.x, s.z - house.z) < 0.5)!;
      const wall = solid.x + Math.abs(Math.cos(solid.rot)) * solid.hw + Math.abs(Math.sin(solid.rot)) * solid.hd;
      w.mover = { ...w.mover, x: wall + 6, z: solid.z, y: w.ground.height(wall + 6, solid.z) };
      w.orbit = { ...w.orbit, yaw: -Math.PI / 2 };
      return wall;
    });
    await page.locator('.walk-stage').focus();
    // Up to the house's front wall, less the figure's width...
    await untilWalked(page, () => page.keyboard.down('KeyW'), (m) => m.x < front + 0.9, 'did not walk west to the house');
    // ...and on pushing into it for a good while longer, no further: two seconds of the walk's own
    // time, since two on the wall clock could pass with no frame drawn and nothing pushed at all.
    await walkFor(page, 2);
    await page.keyboard.up('KeyW');
    expect((await where(page))!.x, 'walked into the house').toBeGreaterThan(front - 0.1);
  });

  test('every door opens its venue, a building’s from its keeper inside, and Escape brings you back out onto the street', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const doors = await page.evaluate(() => (window as unknown as { __walker: { site: { doors: { name: string; venue?: string; sect?: string }[] } } }).__walker.site.doors.filter((d) => d.venue));
    // Cloudrest has all four venues.
    expect(doors.map((d) => d.venue).sort()).toEqual(['auction', 'market', 'restaurant', 'teahouse']);
    const titles: Record<string, string> = { market: 'Cloudrest Town Market', auction: 'Cloudrest Town Auction House', restaurant: 'Cloudrest Town Restaurant', teahouse: 'Cloudrest Town Teahouse' };
    const SERVE: Record<string, string> = { auction: 'See the lots', restaurant: 'See the menu', teahouse: 'Order tea' };
    for (const d of doors) {
      await standAt(page, d.name);
      const prompt = page.getByRole('button', { name: `Enter ${d.name}` });
      await expect(prompt).toBeVisible();
      await page.locator('.walk-stage').focus();
      await page.keyboard.press('KeyF');
      // The market is stalls in the street: its wares, at once. The others are buildings: inside, the
      // keeper behind the counter, and what the venue sells is asked of them (InteriorMode.tsx).
      const panel = page.locator('.modal').filter({ has: page.getByRole('heading', { name: titles[d.venue!], exact: true }) });
      if (d.venue !== 'market') {
        const inside = page.locator('.room-mode').filter({ has: page.getByRole('heading', { name: titles[d.venue!], exact: true }) });
        await expect(inside, `${d.name} had no inside`).toBeVisible();
        await inside.getByRole('button', { name: SERVE[d.venue!] }).click();
      }
      await expect(panel, `${d.name} did not open`).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      if (d.venue !== 'market') {
        // The panel closes back into the building; Escape again, and out of the door.
        await expect(page.locator('.room-mode')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.locator('.room-mode')).toHaveCount(0);
      }
      // Still walking: the street, not the map.
      await expect(page.getByRole('dialog', { name: 'Cloudrest Town' })).toBeVisible();
    }
  });

  // A building's inside and the abode are one room scene (RoomMode.tsx). Its figure once read a sword
  // the room never gave it, and every frame threw: the keys were heard but nobody walked, and nothing
  // could be set down while arranging.
  test('inside a building, the keys walk you about the room', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const door = await page.evaluate(() => (window as unknown as { __walker: { site: { doors: { name: string; venue?: string }[] } } }).__walker.site.doors.find((d) => d.venue === 'teahouse')!.name);
    await standAt(page, door);
    await page.locator('.walk-stage').focus();
    await page.keyboard.press('KeyF');
    await expect(page.locator('.room-mode')).toBeVisible();
    const z = () => page.evaluate(() => (window as unknown as { __room?: { walker: { mover: { z: number } } } }).__room?.walker.mover.z ?? null);
    await expect.poll(z, { timeout: 30_000 }).not.toBeNull();
    const start = (await z())!;
    await page.keyboard.down('KeyW');
    await expect.poll(async () => Math.abs((await z())! - start), { timeout: 60_000, message: 'W did not walk the figure inside' }).toBeGreaterThan(0.5);
    await page.keyboard.up('KeyW');
  });

  test('inside the market, typing in its search walks nobody anywhere', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    await standAt(page, 'Cloudrest Town Market');
    // Clicked without Playwright's checks first: at two frames a second its wait for the door to
    // take the pointer never finished, while a plain click opened the market in under a second.
    await page.getByRole('button', { name: 'Enter Cloudrest Town Market' }).click({ force: true });
    const market = page.getByRole('dialog', { name: 'Cloudrest Town Market' });
    await expect(market).toBeVisible();
    const before = (await where(page))!;
    await market.getByRole('searchbox').fill('wasd');
    // The street holds still behind the market, so where the figure stands cannot tell on its own:
    // W held down in the search is not held by the walker either.
    await market.getByRole('searchbox').focus();
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(800);
    const held = await page.evaluate(() => (window as unknown as { __walker: { held: { forward: number; right: number } } }).__walker.held);
    await page.keyboard.up('KeyW');
    expect(held, 'W in the search was held by the walker').toMatchObject({ forward: 0, right: 0 });
    const after = (await where(page))!;
    expect(Math.hypot(after.x - before.x, after.z - before.z), 'the figure walked while typing').toBeLessThan(0.01);
    // And the market works: its rows are there to buy from.
    await market.getByRole('searchbox').fill('');
    await expect(market.locator('.stall-row').first()).toBeVisible();
  });

  test('the sect’s door opens its main hall, its head opens the sect, and from there its page', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    await standAt(page, 'the Azure Cloud Sword Sect');
    // As a player would: the prompt first. Enter pressed before the next frame had found the door
    // did nothing, now and then, under a full suite's load.
    await expect(page.getByRole('button', { name: 'Enter the Azure Cloud Sword Sect' })).toBeVisible();
    await page.locator('.walk-stage').focus();
    await page.keyboard.press('Enter');
    // Inside its main hall, the sect is asked of its head (InteriorMode.tsx).
    const hall = page.getByRole('dialog', { name: 'Azure Cloud Sword Sect, the Main Hall' });
    await expect(hall).toBeVisible();
    await hall.getByRole('button', { name: 'Speak for the sect' }).click();
    const sect = page.getByRole('dialog', { name: 'Azure Cloud Sword Sect', exact: true });
    await expect(sect).toBeVisible();
    await sect.getByRole('button', { name: 'Visit the sects' }).click();
    // Out of the walk and onto the Sects page.
    await expect(page.locator('.walk-mode')).toHaveCount(0);
    // The page is titled "Sects", or with the sect's own name for somebody who has joined one.
    await expect(page.locator('#main h1')).toHaveText(/^(Sects|.*(Sect|Palace|Valley|Monastery|Pavilion|Mountain))$/);
  });

  test('walking up to a wanderer is how you meet them', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    await page.evaluate(() => {
      const g = (window as unknown as { game: { state: { companions: { met: string[] } } } }).game;
      g.state.companions.met = g.state.companions.met.filter((id) => id !== 'yunQingxuan');
    });
    await standBy(page, 'cast:yunQingxuan');
    await page.getByRole('button', { name: 'Talk to Yun Qingxuan' }).click();
    const talk = page.getByRole('dialog', { name: 'Yun Qingxuan' });
    // Before you have met: the scene of meeting her, and the choice.
    await expect(talk).toContainText('Zither notes drift down');
    await talk.getByRole('button', { name: 'Introduce yourself' }).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { game: { state: { companions: { met: string[] } } } }).game.state.companions.met.includes('yunQingxuan'))).toBe(true);
    // And now she talks to you as somebody she knows.
    await expect(talk.locator('.talk-line')).toBeVisible();
    await expect(talk.getByRole('button', { name: 'Introduce yourself' })).toHaveCount(0);
  });

  test('a keeper waits at their post and talks with you as you come up', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const played = (id: string) => page.evaluate((who) => (window as unknown as { __peopleLive: Record<string, { played?: string | null }> }).__peopleLive[who]?.played ?? null, id);
    // Out of reach: waiting, or reaching for the goods (people.ts, stanceFor), once the model is in.
    await expect.poll(() => played('keeper:teahouse'), { timeout: 60_000 }).toMatch(/^(Wait|Use)$/);
    await standBy(page, 'keeper:teahouse');
    await expect.poll(() => played('keeper:teahouse'), { timeout: 10_000 }).toBe('Talk');
  });

  test('the figure leaps with the library jump, and talks with its hands in a conversation', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const playing = () => page.evaluate(() => (window as unknown as { __playerRig?: { playing: string[] } }).__playerRig?.playing.join(' ') ?? '');
    await expect.poll(playing, { timeout: 60_000 }).toMatch(/Idle/);
    await page.locator('.walk-stage').focus();
    await page.keyboard.down('Space');
    await expect.poll(playing, { timeout: 5_000, intervals: [50] }).toMatch(/JumpAir/);
    await page.keyboard.up('Space');
    await standBy(page, 'keeper:teahouse');
    await page.keyboard.press('KeyF');
    await expect(page.getByRole('dialog', { name: /tea master/ })).toBeVisible();
    await expect.poll(playing, { timeout: 5_000 }).toMatch(/Talk/);
  });

  test('a keeper takes you inside, and townsfolk have something to say', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    await standBy(page, 'keeper:teahouse');
    await page.locator('.walk-stage').focus();
    await page.keyboard.press('KeyF');
    const keeper = page.getByRole('dialog', { name: /tea master/ });
    await expect(keeper.locator('.talk-line')).not.toBeEmpty();
    await keeper.getByRole('button', { name: 'Step inside' }).click();
    await expect(page.getByRole('dialog', { name: 'Cloudrest Town Teahouse' })).toBeVisible();
    await page.keyboard.press('Escape');
    // Townsfolk who stand about keep the day's hours (people.ts, 8 to 18): make it noon in the world,
    // so one is out whatever the hour the suite runs at. Set from the teahouse's door, out of sight of
    // the market, where who is about is settled.
    await page.evaluate(() => {
      const t = (window as unknown as { game: { state: { time: { worldSec: number } } } }).game.state.time;
      t.worldSec = Math.floor(t.worldSec / 240) * 240 + 120;
    });
    // Who is about changes only while they are out of sight, on a frame drawn here: at two or three
    // frames a second, half a second sometimes drew none before the figure was moved to the market,
    // and the townsfolk who had gone home for the evening by the time the walk loaded stayed gone.
    // So a second of the walk's own time, which is four frames at the least, however slowly they come.
    await walkFor(page, 1);
    // A townsperson standing about, walked up to from the side away from the nearest door. From
    // their market side, on some days a passer-by on their lane was nearer than they were, and at a
    // door the game rightly offers the door before someone only passing.
    const stander = await page.evaluate(() => {
      const win = window as unknown as {
        __people: { npcs: { id: string; name: string; kind: string; route?: unknown; x: number; z: number }[] };
        __walker: { site: { doors: { x: number; z: number }[] } };
      };
      const n = win.__people.npcs.find((x) => x.kind === 'townsfolk' && !x.route)!;
      const door = win.__walker.site.doors.reduce((a, b) => (Math.hypot(a.x - n.x, a.z - n.z) < Math.hypot(b.x - n.x, b.z - n.z) ? a : b));
      const away = Math.hypot(n.x - door.x, n.z - door.z) || 1;
      return { name: n.name, x: n.x + ((n.x - door.x) / away) * 1.4, z: n.z + ((n.z - door.z) / away) * 1.4 };
    });
    await standOn(page, stander.x, stander.z);
    // As a player would: the prompt first. F pressed before a frame had found them opened the market
    // they stand by instead, now and then, under a full suite's load.
    await expect(page.getByRole('button', { name: `Talk to ${stander.name}` })).toBeVisible({ timeout: 15_000 });
    await page.locator('.walk-stage').focus();
    await page.keyboard.press('KeyF');
    const folk = page.locator('.modal').filter({ has: page.locator('.talk-line') });
    await expect(folk.locator('.talk-line')).toHaveText(/^“.+”$/);
    await folk.getByRole('button', { name: 'Farewell' }).click();
    await expect(page.locator('.modal')).toHaveCount(0);
  });

  test('a rival can be challenged from where they stand', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    await standBy(page, 'cast:linTian');
    await page.getByRole('button', { name: 'Talk to Lin Tian' }).click();
    const talk = page.getByRole('dialog', { name: 'Lin Tian' });
    await expect(talk.locator('.talk-line')).toBeVisible();
    await talk.getByRole('button', { name: 'Challenge them on the Martial Stage' }).click();
    await expect(page.locator('.walk-mode')).toHaveCount(0);
    await expect(page.locator('#main h1')).toHaveText(/Martial Stage/);
  });

  test('a browser that will not draw 3D says so, and the game goes on', async ({ page }) => {
    // A player's report (2026-11-29): the browser handed three.js no WebGL context, and the error
    // went all the way up to "Something went wrong" and stopped the whole game.
    await page.addInitScript(() => {
      const real = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
        return /webgl/.test(kind) ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest);
      } as typeof real;
    });
    await openWorld(page);
    await page.getByRole('button', { name: /^Walk / }).click();
    const scene = page.getByRole('dialog', { name: 'Cloudrest Town' });
    await expect(scene.getByText('This browser would not draw the 3D world.')).toBeVisible({ timeout: 45_000 });
    await expect(page.getByText('Something went wrong')).toHaveCount(0);
    // The way out still works (on a phone, from its menu), and the map is where it was.
    await (await leaveButton(page)).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'World map' })).toBeVisible();
  });

  test('opens from the town you are standing in, too', async ({ page }) => {
    await openWorld(page);
    await page.getByRole('button', { name: /^Cloudrest Town/ }).click();
    await page.getByRole('button', { name: /Walk here/ }).click();
    await expect(page.locator('.walk-mode canvas')).toBeVisible({ timeout: 20_000 });
  });
});
