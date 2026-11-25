import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The interface review's interaction findings (2026-11-24): what a press does when it is pressed
// twice, when the page breaks, and when the part of the game it asks for has not arrived yet.
// Backups and friend cards are covered by unit tests (platform/backups.test.ts, friendProfile.test.ts);
// the sect ranking and the 3D loading scroll need a server or the 3D world and are checked by hand.

const KEY = 'ascendant-dao:local:0';
const NAME = 'Disposable Test Cultivator';

async function enter(page: Page) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  save.player.name = NAME;
  await page.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(k, v);
      sessionStorage.setItem('seeded', '1');
    }
  }, [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
}

async function go(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name, exact: true }).first().click();
}

const stillHere = (page: Page) => page.evaluate(([k, n]) => (localStorage.getItem(k) ?? '').includes(n), [KEY, NAME] as const);

test('a double press on Hard reset opens the question and erases nothing (finding 1)', async ({ page }, info) => {
  await enter(page);
  await go(page, 'Settings');
  await page.getByRole('tab', { name: 'Saves' }).click();
  const reset = page.getByRole('button', { name: 'Reset game…' });
  await reset.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const box = (await reset.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  // Twice at the same spot, as a hurried thumb or a double-click would.
  if (info.project.name.startsWith('phone')) {
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
  } else {
    await page.mouse.dblclick(x, y);
  }
  await page.waitForTimeout(800);
  expect(await stillHere(page), 'the cultivator survived the double press').toBe(true);
  // If the question is still up, it starts on Cancel, before the erase, and Cancel shuts it.
  const ask = page.getByRole('dialog', { name: 'Erase this cultivator?' });
  if (await ask.isVisible().catch(() => false)) {
    await expect(ask.getByRole('button', { name: 'Cancel' })).toBeFocused();
    const order = await ask.getByRole('button').allInnerTexts();
    expect(order.indexOf('Cancel')).toBeLessThan(order.findIndex((t) => t.startsWith('Erase')));
    await ask.getByRole('button', { name: 'Cancel' }).click();
  }
  expect(await stillHere(page)).toBe(true);
});

test('the crash screen says when the game was last saved, and Copy says what it did (finding 7)', async ({ page }) => {
  // A browser that will not copy: the report is shown to select instead.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) } });
  });
  await enter(page);
  // Break the page on purpose: a realm the game has no record of stops it drawing.
  await page.evaluate(() => {
    const g = (window as unknown as { __game: { state: { player: { realm: number } }; commit: () => void } }).__game;
    g.state.player.realm = 9999;
    g.commit();
  });
  const alert = page.getByRole('alert');
  await expect(alert.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();
  await expect(alert).toContainText(/Your progress was saved at \d|could not be saved just now/);
  await alert.getByRole('button', { name: 'Copy the error report' }).click();
  await expect(alert.getByText('This browser would not copy it.')).toBeVisible();
  await expect(alert.getByRole('textbox')).toHaveValue(/Error/);
});

test('quick search takes what is typed while it is still arriving (finding 4)', async ({ page }) => {
  // Hold the search back until the test lets it go, as a slow connection would.
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  await page.route('**/QuickSearch*.js', async (route) => {
    await gate;
    await route.continue();
  });
  await enter(page);
  await page.getByRole('button', { name: 'Quick search (Ctrl+K)' }).click();
  const box = page.getByRole('dialog', { name: 'Quick search' }).getByRole('searchbox');
  await expect(box).toBeFocused();
  // Typed while waiting; "r" alone would queue the last job again if it fell through to the game.
  await page.keyboard.type('storage r');
  const queuedBefore = await page.evaluate(() => (window as unknown as { __game: { state: { activityQueue: unknown[] } } }).__game.state.activityQueue.length);
  release();
  await expect(page.getByRole('listbox', { name: 'Results' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Quick search' }).getByRole('searchbox')).toHaveValue('storage r');
  const queuedAfter = await page.evaluate(() => (window as unknown as { __game: { state: { activityQueue: unknown[] } } }).__game.state.activityQueue.length);
  expect(queuedAfter).toBe(queuedBefore);
});

// ── Coming back (brief 4) ─────────────────────────────────────────────────────────────────────────

async function backAfter(page: Page, edit: (save: Record<string, any>) => void) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  edit(save);
  save.lastUpdate = Date.now() - 3 * 3600 * 1000;
  await page.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(k, v);
      sessionStorage.setItem('seeded', '1');
    }
  }, [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeAttached({ timeout: 30_000 });
}

test('coming back to a brew that ran short: one line, and Find goes to the herb with the way back', async ({ page }) => {
  await backAfter(page, (s) => {
    s.activityQueue = [{ kind: 'craft', actionId: 'brew_minor_healing', qty: 10, made: 0 }];
    s.action = { type: 'skill', actionId: 'brew_minor_healing', progressSec: 0, queued: true };
    s.bank.spirit_grass = 4;
    s.bank.dew_lotus = 2;
    s.bank.minor_healing_pill = 0;
  });
  const away = page.getByRole('dialog', { name: /While you were away/ });
  await expect(away).toBeVisible({ timeout: 30_000 });
  await expect(away.getByRole('status').first()).toContainText(/Minor Healing Pill: \d+ of 20 made\. The rest need/);
  // One action for it, not two.
  await expect(away.getByRole('button', { name: /^Open the queue to fix/ })).toHaveCount(0);
  await away.getByRole('button', { name: /^Find / }).click();
  await expect(away).toHaveCount(0);
  const bar = page.getByRole('region', { name: 'Back to your plan' });
  await expect(bar).toContainText('Minor Healing Pill ×20');
  await bar.getByRole('button', { name: /^Back to / }).click();
  await expect(page.locator('.queue-drawer')).toBeVisible();
});

test('coming back with nothing to act on: a line over the page, the full report a press away', async ({ page }) => {
  await backAfter(page, (s) => {
    s.activityQueue = [];
    s.action = { type: 'meditate' };
  });
  const note = page.locator('.away-note');
  await expect(note).toContainText(/Back after 3h/);
  await expect(page.getByRole('dialog', { name: /While you were away/ })).toHaveCount(0);
  await note.getByRole('button', { name: 'What happened' }).click();
  const away = page.getByRole('dialog', { name: /While you were away/ });
  await expect(away).toBeVisible();
  await away.getByRole('button', { name: 'Continue cultivating' }).click();
  await expect(away).toHaveCount(0);
  await expect(note).toHaveCount(0);
});
