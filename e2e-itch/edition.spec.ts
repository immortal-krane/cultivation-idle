import { readFileSync } from 'node:fs';
import { expect, test, type FrameLocator, type Page } from '@playwright/test';

// Which 3D places the itch game opens (roadmap stage 62, src/platform/edition.ts): the cave abode,
// and nothing out of doors. The World page, the region's sheet and your own sect keep everything
// else they do. Run against the real zip, nested and framed as itch serves it.

const KEY = 'ascendant-dao:local:0';

function game(page: Page): FrameLocator {
  return page.frameLocator('#game');
}

async function open(page: Page): Promise<FrameLocator> {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.map = { ...save.map, regionId: 'azureFoothills', travellingTo: null };
  save.action = null;
  // Every frame gets this; only the game's own (the nested folder) has the save to find.
  await page.addInitScript(([k, v]) => {
    if (!location.pathname.includes('html-classic')) return;
    try {
      const s = JSON.parse(v);
      s.lastUpdate = Date.now();
      localStorage.setItem(k, JSON.stringify(s));
    } catch {
      // No storage in this frame: the test fails on the menu, which says so better.
    }
  }, [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const g = game(page);
  await g.getByRole('button', { name: 'Continue', exact: true }).click({ timeout: 30_000 });
  await expect(g.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(400);
    const dialog = g.getByRole('dialog');
    if (!(await dialog.first().isVisible().catch(() => false))) break;
    await dialog.first().getByRole('button', { name: 'Close' }).first().click();
  }
  return g;
}

const go = (g: FrameLocator, name: string) => g.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name }).first().click();

test.describe('itch: the cave abode is the only 3D place', () => {
  test.describe.configure({ timeout: 180_000 });

  test('the World page has its map and its sheets, and no Walk', async ({ page }) => {
    const g = await open(page);
    await go(g, 'The World');
    await expect(g.getByRole('button', { name: 'Travelling merchants' })).toBeVisible();
    await expect(g.getByRole('button', { name: /^Walk/ })).toHaveCount(0);
    // The land you stand in: its sheet still opens, to hunt and to trade, with no way out on foot.
    await g.getByRole('button', { name: /Cloudrest Town/ }).first().click();
    const sheet = g.getByRole('dialog');
    await expect(sheet.getByText('You are here')).toBeVisible();
    await expect(sheet.getByRole('button', { name: /Walk here/ })).toHaveCount(0);
  });

  test('the Abode page steps inside, the keys walk the room, and Leave comes back out', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const g = await open(page);
    await go(g, 'Cave Abode');
    await g.getByRole('button', { name: 'Enter your abode' }).click();
    const room = g.locator('.room-mode');
    await expect(room).toBeVisible({ timeout: 60_000 });
    await expect(room.locator('canvas')).toBeVisible({ timeout: 60_000 });
    await room.locator('.walk-stage').focus();
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(1500);
    await page.keyboard.up('KeyW');
    await room.getByRole('button', { name: /^Leave/ }).click();
    await expect(room).toHaveCount(0);
    await expect(g.getByRole('button', { name: 'Enter your abode' })).toBeVisible();
    expect(errors).toEqual([]);
  });
});
