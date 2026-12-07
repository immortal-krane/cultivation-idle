import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The cave abode in 3D, entered the way a player enters it: the Abode page's own button. Nothing
// walked it from there before, and its figure stopped every frame for a day on the live game
// (2026-12-06: the room's walker lost the guard its swordsman reads, RoomMode.tsx). So: you step in,
// nothing throws, the keys (or a phone's stick) walk you, another room opens, and Leave comes back.

const KEY = 'ascendant-dao:local:0';

interface Room { room: string; walker: { mover: { x: number; z: number } } }
const room = (page: Page) => page.evaluate(() => {
  const r = (window as unknown as { __room?: Room }).__room;
  return r ? { room: r.room, x: r.walker.mover.x, z: r.walker.mover.z } : null;
});

async function enter(page: Page) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.abode.rooms = { ...save.abode.rooms, meditation: 1 };
  await page.addInitScript(([k, v]) => {
    const s = JSON.parse(v);
    s.lastUpdate = Date.now();
    localStorage.setItem(k, JSON.stringify(s));
  }, [KEY, JSON.stringify(save)] as const);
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
