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
  // Whatever the first moments open, one after another: the detail question (answered with the
  // default, Standard), a tour, the pages that have come within reach, the day's fortune.
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(600);
    const picker = page.getByRole('button', { name: /^Continue with/ });
    const skip = page.getByRole('button', { name: 'Skip the tour' });
    const close = page.getByRole('dialog').getByRole('button', { name: 'Close' });
    if (await picker.isVisible().catch(() => false)) await picker.click();
    else if (await skip.isVisible().catch(() => false)) await skip.click();
    else if (await close.first().isVisible().catch(() => false)) await close.first().click();
    else if (await page.getByRole('dialog').isVisible().catch(() => false)) await page.keyboard.press('Escape');
    else break;
  }
  const notToday = page.getByRole('button', { name: 'Not today' });
  if (await notToday.isVisible().catch(() => false)) await notToday.click();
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
  // A page's first-visit guide sits over its painting; a store picture shows the page itself.
  const gotIt = page.getByRole('button', { name: 'Got it' });
  if (await gotIt.isVisible().catch(() => false)) {
    await gotIt.click();
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

test.describe('store screenshots', () => {
  test('captures the pages worth showing', async ({ page }) => {
    rmSync(OUT, { recursive: true, force: true });
    mkdirSync(OUT, { recursive: true });

    await page.setViewportSize({ width: 1440, height: 900 });
    await enterGame(page);

    // The pages that show the game best since the ink-wash redesign (docs/SPEC.md, "The redesign").
    await shot(page, '1-cultivation', 'Cultivation');
    await shot(page, '2-world', 'The World');
    await shot(page, '3-martial-stage', 'Martial Stage');
    await shot(page, '4-dao', 'Dao');
    await shot(page, '5-divination', 'Divination');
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
    const gotIt = page.getByRole('button', { name: 'Got it' });
    if (await gotIt.isVisible().catch(() => false)) await gotIt.click();
    await page.waitForTimeout(400);

    for (let i = 0; i < 36; i++) {
      await page.screenshot({ path: `${OUT}/frames/${String(i).padStart(3, '0')}.png` });
      await page.waitForTimeout(110);
    }
  });
});
