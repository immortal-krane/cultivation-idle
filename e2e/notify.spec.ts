import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { REALMS } from '../src/data/realms';

// Notifications (src/platform/notify.ts, src/ui/useNotifyEvents.ts). The browser's own notification
// system is replaced with one that writes down what it was asked to show, and the page is told it
// is in a background tab, so the test sees exactly what a player would be sent.

const KEY = 'ascendant-dao:local:0';
const SETTINGS = 'ascendant-dao:settings:v1';

/** A cultivator one meditation lap from a base ready to break through. */
function almostReady(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  const realm = save.player.realm as number;
  save.player.stage = REALMS[realm].stageNames.length - 1;
  save.circulation.phase = 'stabilize';
  save.circulation.stability = 99;
  save.action = { type: 'meditate' };
  // This realm also asks for a Dao at level 7: without it the base is full but the breakthrough is not open.
  (Object.values(save.daos)[0] as { level: number }).level = 7;
  return JSON.stringify(save);
}

async function load(page: Page, opts: { enabled: boolean; hidden: boolean }) {
  await page.addInitScript(
    ([k, v, sk, enabled, hidden]) => {
      // Saved a moment ago, so there is no catch-up on load: the base becomes ready while the page
      // is open, which is the change a notification is for. (With an old save the catch-up made it
      // ready before the page existed, and loading a ready save is deliberately not news.)
      const save = JSON.parse(v as string);
      save.lastUpdate = Date.now();
      localStorage.setItem(k as string, JSON.stringify(save));
      const s = JSON.parse(localStorage.getItem(sk as string) ?? '{}');
      localStorage.setItem(sk as string, JSON.stringify({ ...s, notify: enabled, detailChosen: true }));
      const w = window as unknown as { sent: string[]; Notification: unknown };
      w.sent = [];
      class Recorder {
        static permission = 'granted';
        static requestPermission = async () => 'granted';
        constructor(title: string) {
          w.sent.push(title);
        }
      }
      w.Notification = Recorder;
      Object.defineProperty(document, 'hidden', { get: () => hidden, configurable: true });
    },
    [KEY, almostReady(), SETTINGS, opts.enabled, opts.hidden] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
}

const sent = (page: Page) => page.evaluate(() => (window as unknown as { sent: string[] }).sent);

test.describe('notifications', () => {
  test('a base that becomes ready to break through, with the game out of sight, sends one', async ({ page }) => {
    await load(page, { enabled: true, hidden: true });
    await expect.poll(() => sent(page), { timeout: 20_000 }).toContain('Ready to break through');
    // Once, not every tick it stays ready.
    await page.waitForTimeout(3_000);
    expect((await sent(page)).filter((t) => t === 'Ready to break through')).toHaveLength(1);
  });

  test('nothing is sent while the game is on screen', async ({ page }) => {
    await load(page, { enabled: true, hidden: false });
    // Ready to break through: the goal says so, or names the storm to prepare for first (idle audit).
    await expect(page.locator('.next-goal')).toContainText(/break through|first storm/i, { timeout: 20_000 });
    expect(await sent(page)).toEqual([]);
  });

  test('nothing is sent unless the player switched them on', async ({ page }) => {
    await load(page, { enabled: false, hidden: true });
    // Ready to break through: the goal says so, or names the storm to prepare for first (idle audit).
    await expect(page.locator('.next-goal')).toContainText(/break through|first storm/i, { timeout: 20_000 });
    expect(await sent(page)).toEqual([]);
  });
});
