import { mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { STORY_BEATS } from '../src/data/story';

// Store screenshots for the itch.io page. Run with `npm run shots`, which generates the save
// first. These are pictures of the real game driven through the real UI, not mockups.

/**
 * The shared fixture (scripts/shot-save.test.ts), with what the store pictures show on top of it:
 * a Supreme Inheritance Art held, a full equipment set worn, and the tabs the shots open on. Added
 * here rather than in the fixture, which the e2e suites share and depend on as it is.
 */
function storeSave(): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.supreme = { owned: { battleSage: { stage: 3, mastery: 1200 }, threePureOnes: { stage: 1, mastery: 40 } }, belted: 'battleSage', trials: { soulSage: { step: 1, lastFailAt: 0 } } };
  s.equipment = { weapon: 'star_iron_sword_flawless', robe: 'leviathan_scale_robe', treasure: 'sea_sovereign_pearl' };
  s.refinement = { weapon: 6, robe: 4, treasure: 3 };
  Object.assign(s.bank, { star_iron_sword_fine: 2, sky_severing_saber: 1, flame_silk_robe: 1, cloud_silk_robe: 1, hg_4_robe: 1 });
  // A title worn, so its rarity's colour is in the picture.
  s.player.title = 'skill50';
  // The story told so far, so no scene of it opens over a picture.
  s.story = { ...s.story, seen: STORY_BEATS.map((b) => b.id), queue: [] };
  return JSON.stringify(s);
}
const SAVE = storeSave();
const OUT = 'screenshots';

/** Local mode keys every save to the "local" account. See storageKeyFor(). */
const KEY = 'ascendant-dao:local:0';

async function enterGame(page: Page) {
  await page.addInitScript(
    ([key, save]) => {
      try {
        localStorage.setItem(key, save);
        // The tabs each shot opens on (ui/usePageTab.ts).
        localStorage.setItem('ascendant-dao:tab:techniques', 'inheritances');
        localStorage.setItem('ascendant-dao:tab:character', 'self');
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
  await closeDialogs(page);
}

/** Anything that opened on its own since (a story conversation, a notice) is closed first. */
async function closeDialogs(page: Page) {
  for (let i = 0; i < 6; i++) {
    const dialog = page.getByRole('dialog');
    if (!(await dialog.first().isVisible().catch(() => false))) return;
    const close = dialog.getByRole('button', { name: /^(Close|Continue|Continue cultivating|Step outside|Got it|Not now|Later)$/ });
    if (await close.first().isVisible().catch(() => false)) await close.first().click();
    else await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }
}

async function shot(page: Page, name: string, navLabel?: string) {
  await closeDialogs(page);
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
  await closeDialogs(page);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

/** Open a tab on the current page by its name. */
async function openTab(page: Page, name: RegExp | string) {
  await page.getByRole('tab', { name }).first().click();
  await page.waitForTimeout(500);
}

test.describe('store screenshots', () => {
  test('captures the pages worth showing', async ({ page }) => {
    // Eight pages on a slow machine, each with its painting to load.
    test.setTimeout(360_000);
    // Only the numbered store pictures are replaced. The folder also holds the itch theme and the
    // covers, which are not this script's to delete.
    mkdirSync(OUT, { recursive: true });
    for (const f of readdirSync(OUT)) if (/^\d+-.*\.png$/.test(f)) rmSync(`${OUT}/${f}`);

    await page.setViewportSize({ width: 1440, height: 900 });
    await enterGame(page);

    // The pages that show the game best, the newest work among them.
    await shot(page, '1-cultivation', 'Cultivation');
    await shot(page, '2-world', 'The World');
    await shot(page, '3-inheritances', 'Techniques');
    await page.locator('summary', { hasText: 'The Nine Sages' }).first().click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/3-inheritances.png` });
    await shot(page, '4-character', 'Character');
    // The ring with the Star and Sea set worn, and a piece compared against what is in its slot.
    await shot(page, '5-storage-ring', 'Storage Ring');
    await shot(page, '6-treasures', 'Treasures');
    await openTab(page, 'The Rankings');
    await page.screenshot({ path: `${OUT}/6-treasures.png` });
    await shot(page, '7-martial-stage', 'Martial Stage');
    await shot(page, '8-dao', 'Dao');
  });

  test('captures cover frames at 630x500 proportions', async ({ page }) => {
    mkdirSync(`${OUT}/frames`, { recursive: true });

    // 1260x1000 scales down to itch's 630x500 cover exactly, with no cropping.
    await page.setViewportSize({ width: 1260, height: 1000 });
    await enterGame(page);
    await closeDialogs(page);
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
