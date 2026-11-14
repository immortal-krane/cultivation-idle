import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The body shows your realm (src/data/dantian.ts, src/ui/art/Dantian.tsx): what sits in the
// dantian on the meridian body, and the grade you earned for it, named under the body and in the
// body map's own label for anyone who cannot see it.

const KEY = 'ascendant-dao:local:0';

async function meridiansAt(page: Page, realm: number, grades: Record<string, string | null>) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.realm = realm;
  save.player.stage = 0;
  Object.assign(save.player, grades);
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  // Reveals, and the story: a save set to a realm gets that realm's chapters, each queued a tick
  // after the one before closes.
  for (let i = 0; i < 6; i++) {
    if (i > 0) await page.waitForTimeout(1500);
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /^Meridians/ }).first().click();
  return page.locator('.bodymap-figure').first();
}

test.describe('the dantian on the body', () => {
  test('a flawless golden core is named, and wears its ring', async ({ page }) => {
    const body = await meridiansAt(page, 3, { coreGrade: 'flawless' });
    await expect(body.locator('figcaption')).toContainText('Flawless Golden Core');
    await expect(body.getByRole('img')).toHaveAttribute('aria-label', /In your dantian: Flawless Golden Core/);
    await expect(body.locator('.dt-core.dt-core')).toHaveCount(1);
    await expect(body.locator('.dt-core-ring')).toHaveCount(1);
  });

  test('a ninth-grade core does not', async ({ page }) => {
    const body = await meridiansAt(page, 3, { coreGrade: 'grade9' });
    await expect(body.locator('figcaption')).toContainText('9th-Grade Golden Core');
    await expect(body.locator('.dt-core-ring')).toHaveCount(0);
  });

  test('an immortal wears a halo', async ({ page }) => {
    const immortal = await meridiansAt(page, 10, {});
    await expect(immortal.locator('.dt-halo')).toHaveCount(1);
    await expect(immortal.locator('figcaption')).toContainText('Immortal light');
  });
});
