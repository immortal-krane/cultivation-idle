import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The cave abode in 3D, entered the way a player enters it: the Abode page's own button. Nothing
// walked it from there before, and its figure stopped every frame for a day on the live game
// (2026-12-06: the room's walker lost the guard its swordsman reads, RoomMode.tsx). So: you step in,
// nothing throws, the keys (or a phone's stick) walk you, another room opens, and Leave comes back.

const KEY = 'ascendant-dao:local:0';

interface Piece { kind: string; x: number; z: number; rot: number; own?: boolean }
interface Room { room: string; walker: { mover: { x: number; z: number } }; pieces: Piece[] }
const room = (page: Page) => page.evaluate(() => {
  const r = (window as unknown as { __room?: Room }).__room;
  return r ? { room: r.room, x: r.walker.mover.x, z: r.walker.mover.z } : null;
});

const piecesNow = (page: Page) => page.evaluate(() => (window as unknown as { __room: Room }).__room.pieces.map((p) => ({ ...p })));

/** Where a spot on the room's floor is on the screen, through the room's own camera. */
const screenOf = (page: Page, x: number, z: number, y = 0) =>
  page.evaluate(([x, y, z]) => {
    const r = (window as unknown as { __room: { camera: { position: { clone(): { set(a: number, b: number, c: number): { project(c: unknown): { x: number; y: number } } } } } } }).__room;
    const v = r.camera.position.clone().set(x, y, z).project(r.camera);
    const box = document.querySelector('.room-mode canvas')!.getBoundingClientRect();
    return { x: box.left + ((v.x + 1) / 2) * box.width, y: box.top + ((1 - v.y) / 2) * box.height };
  }, [x, y, z] as const);

/** Seeds the test save once a tab, so a reload finds what was saved, not the seed again. */
async function seed(page: Page, bank: Record<string, number> = {}, rooms: Record<string, number> = {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.abode.rooms = { ...save.abode.rooms, meditation: 1, ...rooms };
  save.bank = { ...save.bank, ...bank };
  await page.addInitScript(([k, v]) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    const s = JSON.parse(v);
    s.lastUpdate = Date.now();
    localStorage.setItem(k, JSON.stringify(s));
  }, [KEY, JSON.stringify(save)] as const);
}

async function enter(page: Page, seeded = false) {
  if (!seeded) await seed(page);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(400);
    const dialog = page.getByRole('dialog');
    if (!(await dialog.isVisible().catch(() => false))) break;
    await dialog.getByRole('button', { name: 'Close' }).first().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Cave Abode' }).first().click();
  await page.getByRole('button', { name: 'Enter your abode' }).click();
  await expect(page.locator('.room-mode')).toBeVisible({ timeout: 45_000 });
  await expect.poll(() => room(page), { timeout: 45_000 }).not.toBeNull();
}

test.describe('the cave abode, walked', () => {
  test.describe.configure({ timeout: 120_000 });

  test('you step in from the Abode page, walk, change rooms and leave, and no frame throws', async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await enter(page);
    const start = (await room(page))!;
    expect(start.room).toBe('hall');
    const moved = async () => {
      const now = (await room(page))!;
      return Math.hypot(now.x - start.x, now.z - start.z);
    };
    if (info.project.name.startsWith('phone')) {
      const stick = page.getByRole('application', { name: /push the stick/i });
      await expect(stick).toBeVisible();
      const box = (await stick.boundingBox())!;
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      await page.mouse.move(cx, cy - 40, { steps: 4 });
      await expect.poll(moved, { timeout: 60_000, message: 'the stick did not walk the figure in the room' }).toBeGreaterThan(0.5);
      await page.mouse.up();
    } else {
      await page.locator('.room-mode .walk-stage').focus();
      await page.keyboard.down('KeyW');
      await expect.poll(moved, { timeout: 60_000, message: 'W did not walk the figure in the room' }).toBeGreaterThan(0.5);
      await page.keyboard.up('KeyW');
    }
    // Another room: you start at its door.
    await page.getByRole('navigation', { name: 'Rooms' }).getByRole('button', { name: 'Meditation Chamber' }).click();
    await expect.poll(async () => (await room(page))?.room, { timeout: 30_000 }).toBe('meditation');
    await expect(page.getByRole('heading', { name: 'Meditation Chamber' })).toBeVisible();
    await page.locator('.room-mode').getByRole('button', { name: /^Leave/ }).click();
    await expect(page.locator('.room-mode')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Enter your abode' })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

// Arranging (furniture.ts, RoomMode.tsx): a piece in your hands is shown where it would go, a spot it
// cannot take says why before anything is set down, and Cancel leaves it where it stood. A finger's tap
// only shows it there; Place here sets it down, with the stick put away so a thumb cannot walk you off.
test.describe('arranging the cave abode', () => {
  test.describe.configure({ timeout: 180_000 });

  const phone = (name: string) => name.startsWith('phone');
  async function aimAt(page: Page, name: string, x: number, z: number) {
    const at = await screenOf(page, x, z);
    if (phone(name)) await page.touchscreen.tap(at.x, at.y);
    else await page.mouse.move(at.x, at.y, { steps: 3 });
  }
  async function pick(page: Page, name: string, p: Piece) {
    const at = await screenOf(page, p.x, p.z, 0.8);
    if (phone(name)) await page.touchscreen.tap(at.x, at.y);
    else await page.mouse.click(at.x, at.y);
  }

  test('a held piece shows where it would go, says why a spot is refused, and Cancel leaves it where it stood', async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await enter(page);
    await page.locator('.room-mode').getByRole('button', { name: 'Arrange' }).click();
    // The list folded away, the whole room shows: on a phone held upright, the camera draws back for it.
    await page.getByRole('button', { name: 'Hide the list' }).click();
    await page.waitForTimeout(1500);
    const before = await piecesNow(page);
    const at = before.findIndex((p) => p.kind === 'lantern' && p.x < 0);
    await pick(page, info.project.name, before[at]);
    const hold = page.getByRole('complementary', { name: /^Holding the floor lantern/ });
    await expect(hold).toBeVisible();
    if (phone(info.project.name)) await expect(page.getByRole('application', { name: /push the stick/i }), 'the stick stays out while arranging').toHaveCount(0);
    const where = (await room(page))!;
    // The doorway: refused, and said so, with nothing set down.
    await aimAt(page, info.project.name, 0, -3.8);
    await expect(hold.getByRole('status')).toHaveText('It cannot stand there. It would block the doorway.');
    await expect(hold.getByRole('button', { name: 'Place here' })).toBeDisabled();
    // Open floor: allowed, but still only shown.
    await aimAt(page, info.project.name, -4, -1.5);
    await expect(hold.getByRole('status')).toContainText('It can stand there.');
    await hold.getByRole('button', { name: /^Cancel/ }).click();
    await expect(hold).toHaveCount(0);
    expect(await piecesNow(page)).toEqual(before);
    // Picking, aiming and cancelling walked nobody anywhere.
    const after = (await room(page))!;
    expect(Math.hypot(after.x - where.x, after.z - where.z)).toBeLessThan(0.05);
    expect(errors).toEqual([]);
  });

  test('a piece of your own, placed and turned, is where you left it after a reload, and the ring counts it', async ({ page }, info) => {
    await seed(page, { furn_lantern: 2 });
    await enter(page, true);
    const mode = page.locator('.room-mode');
    await mode.getByRole('button', { name: 'Arrange' }).click();
    await expect(mode.getByText(/Floor lantern ×2/)).toBeVisible();
    await mode.getByRole('listitem').filter({ hasText: 'Floor lantern' }).getByRole('button', { name: 'Place' }).click();
    const hold = page.getByRole('complementary', { name: /^Holding the floor lantern/ });
    await aimAt(page, info.project.name, 3, -1.5);
    await expect(hold.getByRole('status')).toContainText('It can stand there.');
    await hold.getByRole('button', { name: /^Turn/ }).click();
    await hold.getByRole('button', { name: 'Place here' }).click();
    await expect(hold).toHaveCount(0);
    const mine = (await piecesNow(page)).filter((p) => p.own);
    expect(mine).toEqual([{ kind: 'lantern', x: 3, z: -1.5, rot: Math.PI / 2, own: true }]);
    await expect(mode.getByText(/Floor lantern ×1/)).toBeVisible();
    // Reloaded, and back in: the same piece, the same way round, and one left in the ring.
    await page.reload();
    await enter(page, true);
    expect((await piecesNow(page)).filter((p) => p.own)).toEqual(mine);
    await mode.getByRole('button', { name: 'Arrange' }).click();
    await expect(mode.getByText(/Floor lantern ×1/)).toBeVisible();
  });
});

// The room's own controls under a thumb (2026-12-22): every room of a full abode in one sliding row, the
// one you are in in view, nothing under 44px, and no keyboard key named.
test('on a phone the rooms are one row that slides, and everything you press is big enough', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('phone'), 'a finger only');
  await seed(page, { furn_screen: 1 }, { spiritVein: 1, alchemyRoom: 1, forge: 1, herbGarden: 1, scriptureHall: 1, temperingPool: 1, spiritSpring: 1 });
  await enter(page, true);
  const mode = page.locator('.room-mode');
  const tabs = page.getByRole('navigation', { name: 'Rooms' });
  const view = page.viewportSize()!;
  const last = tabs.getByRole('button').last();
  await last.scrollIntoViewIfNeeded();
  await last.click();
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  const tops = await tabs.getByRole('button').evaluateAll((l) => l.map((b) => Math.round(b.getBoundingClientRect().top)));
  expect(new Set(tops).size, 'the rooms stand in more than one row').toBe(1);
  await expect.poll(async () => { const b = (await last.boundingBox())!; return b.x >= 0 && b.x + b.width <= view.width; }).toBe(true);
  await mode.getByRole('button', { name: 'Arrange' }).click();
  const small = await mode.locator('button, input').evaluateAll((l) => l.filter((e) => e.getClientRects().length && e.getBoundingClientRect().height < 43.5).map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim()));
  expect(small).toEqual([]);
  await expect(mode.locator('kbd').filter({ visible: true })).toHaveCount(0);
  const head = (await mode.locator('.walk-where').boundingBox())!;
  expect(head.y + head.height).toBeLessThanOrEqual((await tabs.boundingBox())!.y + 1);
});
