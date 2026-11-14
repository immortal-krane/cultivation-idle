import { readStory } from './story';
import { expect, test } from '@playwright/test';

// Screenshots of the opening, for looking at rather than asserting on.
//
// Skipped by default: it writes files and proves nothing. Run it when the opening's LOOK has
// changed and you want to see the result:
//
//   npx playwright test e2e/shots.spec.ts --project=desktop --grep-invert nothing
//
// It lives here rather than in a scratch script because getting a brand-new cultivator on screen
// takes an init script that beats the game's own save-on-unload, and that is exactly what
// Playwright's addInitScript is for.

test.describe('opening screenshots', () => {
  test.skip(({ browserName }) => browserName !== 'chromium' || !process.env.SHOTS, 'set SHOTS=1 to write these');

  test('a profession page, arriving closed', async ({ page }) => {
    const { readFileSync } = await import('node:fs');
    const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
    save.action = null;
    const { UNLOCKS } = await import('../src/data/unlocks');
    const keys = UNLOCKS.map((u) => u.key);
    save.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['ascendant-dao:local:0', JSON.stringify(save)] as const);
    await page.goto('/');
    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    const away = page.getByRole('dialog');
    if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Artifact Forging', exact: false }).first().click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'test-results/shot-folds.png' });
  });

  test('the detail question and the tour, step by step', async ({ page }) => {
    await page.goto('/');
    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();

    await expect(page.getByRole('heading', { name: 'Who Are You?' })).toBeVisible();
    await page.screenshot({ path: 'test-results/shot-0-prologue.png' });
    await readStory(page);
    await page.screenshot({ path: 'test-results/shot-0-detail.png' });
    await page.getByRole('button', { name: /^Continue with/ }).click();
    for (let i = 1; i <= 7; i++) {
      await page.waitForTimeout(500);
      await page.screenshot({ path: `test-results/shot-c${i}-creation.png` });
      const next = page.getByRole('button', { name: /^(Next|Skip this step)$/ });
      if (!(await next.isVisible().catch(() => false))) break;
      await next.click();
    }
    await page.getByRole('button', { name: /Male/ }).click();
    await page.getByText('Azure Wood Scripture').first().click();
    await page.getByText('Jian Cultivation').first().click();
    await page.getByRole('textbox', { name: 'Your name' }).fill('Test Cultivator');
    await page.getByRole('button', { name: 'Begin cultivating' }).click();

    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    await page.screenshot({ path: 'test-results/shot-0-origin.png' });
    await readStory(page);
    for (let i = 1; i <= 6; i++) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: `test-results/shot-${i}-tour.png` });
      const next = page.getByRole('button', { name: /^(Next|Skip this step|Start playing|Got it)$/ });
      if (!(await next.isVisible().catch(() => false))) break;
      await next.click();
    }
  });
});
