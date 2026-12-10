import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// Every dialog covers the whole screen, wherever it was opened from.
//
// A dialog is `position: fixed`, which is relative to the screen — unless an ancestor has a
// transform, in which case it is relative to that ancestor instead. The page slide-in animation
// held an identity transform after it finished, and from then on every dialog opened from inside a
// page was laid out inside the page: on a phone, a town opened from the map had its top hidden
// under the top bar and its backdrop covered half the screen. Nothing else in the suite noticed,
// because the dialog was still in the document, still visible and still audited clean by axe.

const KEY = 'ascendant-dao:local:0';

function save(): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  s.map = { ...s.map, regionId: 'azureFoothills', travellingTo: null };
  s.spiritStones = 5_000_000;
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  return JSON.stringify(s);
}

async function enter(page: Page) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save()] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: /Close|Continue/ }).first().click();
}

async function go(page: Page, label: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if ((await page.locator('.app.nav-open').count()) === 0 && (await menu.isVisible())) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: label, exact: false }).first().click();
}

/** Every open dialog's backdrop, measured against the screen. */
async function backdrops(page: Page) {
  // After the entrance animations, which is when the bug showed: it was the animation's END state.
  await page.waitForTimeout(450);
  return page.evaluate(() =>
    [...document.querySelectorAll('.modal-backdrop')].map((el) => {
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height), vw: window.innerWidth, vh: window.innerHeight };
    }),
  );
}

function coversScreen(b: { top: number; left: number; width: number; height: number; vw: number; vh: number }) {
  return b.top === 0 && b.left === 0 && Math.abs(b.width - b.vw) <= 1 && Math.abs(b.height - b.vh) <= 1;
}

test.describe('dialogs cover the screen', () => {
  test('a place opened from the world map', async ({ page }) => {
    await enter(page);
    await go(page, 'The World');
    await page.getByRole('button', { name: /^Cloudrest Town/ }).click();
    const found = await backdrops(page);
    expect(found.length).toBe(1);
    expect(found.every(coversScreen), `a dialog was laid out inside the page: ${JSON.stringify(found)}`).toBe(true);
  });

  test('a confirmation opened from inside another dialog', async ({ page }) => {
    await enter(page);
    await go(page, 'The World');
    await page.getByRole('button', { name: /^Red Dust City/ }).click();
    await page.getByRole('button', { name: 'Travel here' }).click();
    const found = await backdrops(page);
    expect(found.length, 'the confirmation did not open').toBe(2);
    expect(found.every(coversScreen), `a nested dialog was laid out inside its parent: ${JSON.stringify(found)}`).toBe(true);
  });

  test('a confirmation opened from an ordinary page', async ({ page }) => {
    await enter(page);
    await go(page, 'Legacy');
    await page.getByRole('tab', { name: 'End this life' }).click();
    // The reincarnation button asks first; whether it is enabled does not matter to where it opens,
    // so the check falls back to Settings' own confirmation if this save cannot reincarnate.
    const end = page.getByRole('button', { name: /reincarnate/i }).first();
    if (await end.isEnabled().catch(() => false)) await end.click();
    else {
      await go(page, 'Settings');
      await page.getByRole('tab', { name: /^Saves/ }).click();
      await page.getByRole('button', { name: /reset/i }).first().click();
    }
    const found = await backdrops(page);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every(coversScreen), `a dialog was laid out inside the page: ${JSON.stringify(found)}`).toBe(true);
  });
});

// The account menu drops out of the top bar over whatever is beneath it. Once the top bar became a
// layer of its own (the redesign's paper grain), the Chronicle column, drawn after it, covered the
// menu: its Sync button sat "below the Chronicle", visible at the edges and impossible to press.
// Each button in the menu must be the thing actually under its own centre.
test('the account menu opens over the Chronicle, and its buttons can be pressed', async ({ page }) => {
  await enter(page);
  await page.locator('.account-chip > button').click();
  const menu = page.locator('.account-menu');
  await expect(menu).toBeVisible();
  const covered = await menu.evaluate((m) =>
    [...m.querySelectorAll('button')]
      .filter((b) => {
        const r = b.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !top || !b.contains(top);
      })
      .map((b) => b.textContent?.trim()),
  );
  expect(covered, 'buttons in the account menu hidden under something else').toEqual([]);
});
