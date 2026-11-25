import { mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { ALL_DAO_ORDER } from '../src/data/daos';
import { DAY_REAL_SEC } from '../src/data/time';
import { STORY_BEATS } from '../src/data/story';
import { EPOCHS } from '../src/data/universe';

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
  // Every Dao at the level Void Refinement asks for, so the Cultivation picture shows the breakthrough
  // open (in gold) rather than a Dao still to reach.
  for (const d of Object.values(s.daos as Record<string, { level: number }>)) d.level = Math.max(d.level, 7);
  // A title worn, so its rarity's colour is in the picture.
  s.player.title = 'skill50';
  // Every achievement it has earned already told: a list of them unlocking is not a chronicle anyone wants to read.
  for (const a of ACHIEVEMENTS) s.legacy.achievements[a.id] ??= 1;
  // Late morning, so the land is lit in the walk and the sun is up on the page.
  s.time.worldSec = Math.floor(s.time.worldSec / DAY_REAL_SEC) * DAY_REAL_SEC + DAY_REAL_SEC * 0.45;
  // Saved just now: an old timestamp is an absence, and the clock would run on by however long ago that was.
  s.lastUpdate = Date.now();
  // The story told so far, so no scene of it opens over a picture.
  s.story = { ...s.story, seen: STORY_BEATS.map((b) => b.id), queue: [] };
  return JSON.stringify(s);
}
const SAVE = storeSave();

/**
 * The same cultivator far along: past Dao Ancestor, a universe under way, Daos at Unity with their
 * abilities in slots and a fused Dao of their own. The late game a store picture cannot play its way to.
 */
function lateSave(): string {
  const s = JSON.parse(SAVE);
  s.player.realm = 25;
  s.player.stage = 1;
  s.player.ageYears = 41_000;
  s.legacy.highestRealm = 25;
  s.legacy.universe = { epoch: 6, shapes: EPOCHS.slice(0, 6).map((e) => e.shapes[0].id), begun: false, hours: 0 };
  for (const id of ALL_DAO_ORDER.slice(0, 42)) s.daos[id] = { ...s.daos[id], level: 9, percent: 0 };
  s.daos.sword.level = s.daos.lightning.level = 9;
  s.uniqueDao = { ...s.uniqueDao, id: 'heavenSplitting', level: 7, percent: 40 };
  s.legacy.daoBuild = { combat: ['fire', 'metal', 'darkness'], utility: ['rain', 'wind', 'cloud'] };
  return JSON.stringify(s);
}

/** Strong enough to live, weak enough that a fight lasts: what makes a picture of one. */
function fightSave(): string {
  const s = JSON.parse(SAVE);
  s.action = null;
  s.map = { ...s.map, regionId: 'azureFoothills', travellingTo: null };
  s.player.realm = 1;
  s.player.stage = 2;
  s.equipment = { weapon: 'iron_sword', robe: null, treasure: null };
  s.refinement = { weapon: 0, robe: 0, treasure: 0 };
  return JSON.stringify(s);
}
const OUT = 'screenshots';

/** Local mode keys every save to the "local" account. See storageKeyFor(). */
const KEY = 'ascendant-dao:local:0';

async function enterGame(page: Page, save = SAVE) {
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
    [KEY, save] as const,
  );

  await page.goto('/');

  // Without cloud accounts the game offers the local save first.
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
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
      .click({ timeout: 5000 });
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

/** A page the save may not have opened yet is left out and said so, rather than losing the whole set. */
async function tryShot(page: Page, name: string, navLabel: string) {
  try {
    await shot(page, name, navLabel);
  } catch {
    console.log(`shots: no picture of ${navLabel}: it is not open to this save.`);
  }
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
    await shot(page, '01-cultivation', 'Qi Cultivation');
    await shot(page, '02-world', 'The World');
    await shot(page, '03-inheritances', 'Techniques');
    await page.locator('summary', { hasText: 'The Nine Sages' }).first().click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/03-inheritances.png` });
    await shot(page, '04-character', 'Character');
    // The ring with the Star and Sea set worn, and a piece compared against what is in its slot.
    await shot(page, '05-storage-ring', 'Storage Ring');
    await shot(page, '06-treasures', 'Treasures');
    await openTab(page, 'The Rankings');
    await page.screenshot({ path: `${OUT}/06-treasures.png` });
    await shot(page, '07-martial-stage', 'Martial Stage');
    await shot(page, '08-dao', 'Dao');
  });

  test('captures more of the game', async ({ page }) => {
    test.setTimeout(360_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await enterGame(page);
    await tryShot(page, '09-cave-abode', 'Cave Abode');
    await tryShot(page, '10-gu', 'Gu Cultivation');
    await tryShot(page, '11-seclusion', 'Seclusion');
    await tryShot(page, '12-meridians', 'Meridians');
    await tryShot(page, '13-legacy', 'Legacy');
    await tryShot(page, '14-alchemy', 'Alchemy');
  });

  test('captures a fight', async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await enterGame(page, fightSave());
    await shot(page, '18-fight', 'Combat');
    await page.locator('.card').filter({ hasText: 'Green Scale Serpent' }).first().getByRole('button', { name: 'Fight' }).click();
    await expect(page.locator('.foe-stage')).toBeVisible();
    await page.locator('.foe-stage').scrollIntoViewIfNeeded();
    // Blows on both sides, with their numbers in the air.
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}/18-fight.png` });
  });

  test('captures the late game', async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await enterGame(page, lateSave());
    await shot(page, '19-dao-abilities', 'Dao');
    await page.locator('#dao-ability-slots').scrollIntoViewIfNeeded();
    await page.evaluate(() => document.getElementById('dao-ability-slots')?.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/19-dao-abilities.png` });
    await page.locator('.tabs').first().scrollIntoViewIfNeeded();
    await page.evaluate(() => document.querySelector('[role=tablist][aria-label="Kinds of Dao"]')?.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/20-dao-unity.png` });
    await tryShot(page, '21-universe', 'Universe');
    await tryShot(page, '22-cultivation-late', 'Qi Cultivation');
    await tryShot(page, '15-sects', 'Sects');
    await tryShot(page, '16-companion', 'Dao Companion');
    await tryShot(page, '17-disciples', 'Master & Disciples');
  });

  test('captures the walk', async ({ page }) => {
    // The 3D scene draws in software here, a few frames a second.
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    // A day here is four minutes, and getting into the walk takes an hour or two of it: set out before dawn, to stand in the morning.
    const save = JSON.parse(SAVE);
    save.time.worldSec = Math.floor(save.time.worldSec / DAY_REAL_SEC) * DAY_REAL_SEC + DAY_REAL_SEC * 0.22;
    await enterGame(page, JSON.stringify(save));
    await shot(page, '23-walk', 'The World');
    await page.getByRole('button', { name: /^Walk/ }).first().click();
    await expect(page.locator('.walk-stage canvas')).toBeVisible({ timeout: 60_000 });
    // The models arrive after the first frame, and until they do the game draws its own plain stand-ins.
    await page.waitForTimeout(35_000);
    await page.screenshot({ path: `${OUT}/23-walk.png` });
  });

  test('captures cover frames at 630x500 proportions', async ({ page }) => {
    mkdirSync(`${OUT}/frames`, { recursive: true });

    // 1260x1000 scales down to itch's 630x500 cover exactly, with no cropping.
    await page.setViewportSize({ width: 1260, height: 1000 });
    await enterGame(page);
    await closeDialogs(page);
    await page
      .getByRole('navigation', { name: 'Sections' })
      .locator('button', { has: page.locator('span', { hasText: /^Qi Cultivation$/ }) })
      .first()
      .click();
    await page.waitForTimeout(800);
    const gotIt = page.getByRole('button', { name: 'Got it' });
    if (await gotIt.isVisible().catch(() => false)) await gotIt.click();
    // This shot runs minutes after the save was written: the absence line it leaves, and any pop-up
    // that arrives meanwhile, put away so the cover is only the page.
    const away = page.getByRole('button', { name: 'Put this away' });
    if (await away.isVisible().catch(() => false)) await away.click();
    await expect(page.locator('.fx-toast').filter({ visible: true })).toHaveCount(0, { timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(400);

    for (let i = 0; i < 36; i++) {
      await page.screenshot({ path: `${OUT}/frames/${String(i).padStart(3, '0')}.png` });
      await page.waitForTimeout(110);
    }
  });
});
