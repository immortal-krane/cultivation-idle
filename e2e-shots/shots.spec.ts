import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// Store screenshots for the itch.io page. Run with `npm run shots`, which generates the save
// first. These are pictures of the real game driven through the real UI, not mockups.

const SAVE = readFileSync('e2e/.shot-save.json', 'utf8');
const OUT = 'screenshots';

/** Local mode keys every save to the "local" account. See storageKeyFor(). */
const KEY = 'ascendant-dao:local:0';

async function enterGame(page: Page) {
  await page.addInitScript(
    ([key, save]) => {
      try {
        localStorage.setItem(key, save);
      } catch {
        // A private window would land here. The shot would then be of a fresh character, which
        // is worth noticing rather than silently shipping.
      }
    },
    [KEY, SAVE] as const,
  );

  await page.goto('/');

  // Without cloud accounts the game offers the local save first.
  const local = page.getByRole('button', { name: 'Play on this device' });
  if (await local.isVisible().catch(() => false)) await local.click();

  // With a save in slot 0 the roster may appear; take the cultivator that is there.
  const resume = page.getByRole('button', { name: /Lin Yuan|Continue|Play/ }).first();
  if (await resume.isVisible().catch(() => false)) await resume.click();

  // Any catch-up summary is dismissed, so it does not sit over the first picture.
  await page.keyboard.press('Escape');

  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();
  // Let the qi bars settle, and let the toasts the loaded chronicle fires on entry expire, so
  // none of them is caught hanging over the page.
  await page.waitForTimeout(4500);
}

async function shot(page: Page, name: string, navLabel?: string) {
  if (navLabel) {
    // A nav item's accessible name picks up its badge ("Dao 3"), and a prefix match on "Dao"
    // would also hit "Dao Companion". The label lives in its own span, so match that exactly.
    await page
      .getByRole('navigation', { name: 'Sections' })
      .locator('button', { has: page.locator('span', { hasText: new RegExp(`^${navLabel}$`) }) })
      .first()
      .click();
    await page.waitForTimeout(700);
  }
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

test.describe('store screenshots', () => {
  test('captures the pages worth showing', async ({ page }) => {
    rmSync(OUT, { recursive: true, force: true });
    mkdirSync(OUT, { recursive: true });

    await page.setViewportSize({ width: 1440, height: 900 });
    await enterGame(page);

    await shot(page, '1-cultivation', 'Cultivation');
    await shot(page, '2-dao', 'Dao');
    await shot(page, '3-treasures', 'Treasures');
    await shot(page, '4-region', 'The Region');
    await shot(page, '5-gu', 'Gu Cultivation');
    await shot(page, '6-character', 'Character');
  });

  test('captures cover frames at 630x500 proportions', async ({ page }) => {
    mkdirSync(`${OUT}/frames`, { recursive: true });

    // 1260x1000 scales down to itch's 630x500 cover exactly, with no cropping.
    await page.setViewportSize({ width: 1260, height: 1000 });
    await enterGame(page);
    await page
      .getByRole('navigation', { name: 'Sections' })
      .locator('button', { has: page.locator('span', { hasText: /^Cultivation$/ }) })
      .first()
      .click();
    await page.waitForTimeout(800);

    for (let i = 0; i < 36; i++) {
      await page.screenshot({ path: `${OUT}/frames/${String(i).padStart(3, '0')}.png` });
      await page.waitForTimeout(110);
    }
  });
});
