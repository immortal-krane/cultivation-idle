import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// The keyboard in dialogs: search takes the first keystroke, the queue drawer takes focus when it
// opens, a fold's summary is reached and its closed contents are not, and one Escape closes only
// the top layer.

const KEY = 'ascendant-dao:local:0';

function save(): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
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

const queueButton = (page: Page) => page.getByRole('button', { name: /^Queue:/ });
const search = (page: Page) => page.getByRole('dialog', { name: 'Quick search' });

test('Ctrl+K puts the first keystroke in the search, and Escape gives focus back', async ({ page }) => {
  await enter(page);
  await queueButton(page).focus();
  await page.keyboard.press('Control+k');
  await expect(search(page)).toBeVisible();
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.keyboard.type('ov');
  await expect(page.getByRole('searchbox')).toHaveValue('ov');
  await page.keyboard.press('Escape');
  await expect(search(page)).toHaveCount(0);
  await expect(queueButton(page)).toBeFocused();
});

test('the queue drawer takes focus when opened, closes on Escape and returns focus', async ({ page }) => {
  await enter(page);
  await queueButton(page).click();
  const close = page.getByRole('button', { name: 'Close the queue' });
  await expect(close).toBeFocused();
  // Not trapped: Tab leaves the drawer.
  let left = false;
  for (let i = 0; i < 60 && !left; i++) {
    await page.keyboard.press('Tab');
    left = await page.evaluate(() => !document.activeElement?.closest('.queue-drawer'));
  }
  expect(left).toBe(true);
  await queueButton(page).focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('.queue-drawer')).toHaveCount(0);
  await expect(queueButton(page)).toBeFocused();
});

test('one Escape closes only the dialog on top of the queue drawer', async ({ page }) => {
  await enter(page);
  await queueButton(page).click();
  await expect(page.locator('.queue-drawer')).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(search(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(search(page)).toHaveCount(0);
  await expect(page.locator('.queue-drawer')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.queue-drawer')).toHaveCount(0);
});

test('Tab reaches a fold summary and skips what is inside the closed fold', async ({ page }) => {
  await enter(page);
  await page.keyboard.press('Control+k');
  await expect(search(page)).toBeVisible();
  // The search itself, not the box that stands in while it is fetched (ui/LazyWait.tsx): the fold is
  // added to the dialog that stays.
  await expect(search(page).getByRole('listbox')).toBeAttached();
  await search(page).evaluate((d) => {
    const box = document.createElement('div');
    box.innerHTML = '<details id="fold"><summary id="fold-sum">More</summary><button id="fold-btn">Hidden</button></details>';
    d.appendChild(box);
  });
  // Shift+Tab from the first control wraps to the last reachable one: the summary, not the button.
  await page.getByRole('searchbox').focus();
  const first = await page.evaluate(() => {
    const items = [...document.querySelectorAll<HTMLElement>('.modal button, .modal input, .modal summary')];
    return items[0]?.tagName;
  });
  expect(first).toBeTruthy();
  await page.evaluate(() => (document.querySelector('.modal button, .modal input') as HTMLElement).focus());
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#fold-sum')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.modal').locator('button, input, summary').first()).toBeFocused();
});
