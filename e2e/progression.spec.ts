import { readFileSync } from 'node:fs';
import { readStory } from './story';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// The game revealing itself a piece at a time (src/data/unlocks.ts).
//
// The sidebar used to open with thirty-one entries across eight groups before the player had done
// anything, and "there is too much information" was the first thing people said about the game.
// Now it opens with a handful and the rest arrive as they are earned, each with a line saying what
// it is and what to do there first.
//
// The thing that must never break is the other end of it: a cultivator who has been playing for
// weeks must not lose a single page, and must not be handed thirty-five announcements on the day
// they update. That case is the last test here and it is the reason the rest exist.

const KEY = 'ascendant-dao:local:0';

/** A save written before any of this existed: no tutorial field at all, which is the real shape. */
function oldSave(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  delete save.tutorial;
  return JSON.stringify(save);
}

async function enter(page: Page, save?: string) {
  if (save) await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
}

/** Make a cultivator, answering the detail question and stepping past the creation tour. */
async function createCharacter(page: Page) {
  await enter(page);
  await expect(page.getByRole('heading', { name: 'Who Are You?' })).toBeVisible();
  await readStory(page);
  await page.getByRole('button', { name: /^Continue with/ }).click();
  await page.getByRole('button', { name: 'Skip the tour' }).click();
  await page.getByRole('button', { name: /Male/ }).click();
  await page.getByText('Azure Wood Scripture').first().click();
  await page.getByText('Jian Cultivation').first().click();
  await page.getByRole('textbox', { name: 'Your name' }).fill('Test Cultivator');
  await page.getByRole('button', { name: 'Begin cultivating' }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  // The origin's opening and Body Tempering, before the game's own tour.
  await readStory(page);
}

/**
 * Answer the detail question and walk out of the tour.
 *
 * Both are new-player-only, and every test below that is about something else has to get past
 * them first. See src/data/detail.ts and src/ui/Spotlight.tsx.
 */
async function pastTheOpening(page: Page) {
  await readStory(page);
  const picker = page.getByRole('button', { name: /^Continue with/ });
  if (await picker.isVisible().catch(() => false)) await picker.click();
  const skip = page.getByRole('button', { name: 'Skip the tour' });
  if (await skip.isVisible().catch(() => false)) await skip.click();
}

/** Step past whatever the first moments of play have already opened, the story's opening included. */
async function clearCards(page: Page) {
  await readStory(page);
  for (let i = 0; i < 8; i++) {
    // The story's next chapter is queued on the game's next tick, a moment after one closes.
    if (i > 0) await page.waitForTimeout(1500);
    const card = page.getByRole('dialog');
    if (!(await card.isVisible().catch(() => false))) return;
    const go = card.getByRole('button', { name: /^(Understood|Go to |Continue$)/ });
    if (!(await go.isVisible().catch(() => false))) return;
    await go.click();
  }
}

async function sections(page: Page) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  const open = (await page.locator('.app.nav-open').count()) > 0;
  if (!open && (await menu.isVisible())) await menu.click();
  return page.getByRole('navigation', { name: 'Sections' });
}

test.describe('the game opens as you do', () => {
  test('the story’s painting comes first, then the question, and again when the cultivator begins', async ({ page }) => {
    await enter(page);
    // Before anything on the creation screen: the opening of the story, in its painted scene.
    const prologue = page.getByRole('dialog', { name: 'The top of the ladder' });
    await expect(prologue).toBeVisible();
    await expect(page.getByText('How much do you want to see?')).toHaveCount(0);
    // A paragraph at a press.
    await expect(prologue.locator('.story-lines p')).toHaveCount(1);
    await prologue.getByRole('button', { name: 'Continue' }).click();
    await expect(prologue.locator('.story-lines p')).toHaveCount(2);
    await prologue.getByRole('button', { name: 'Read it all' }).click();
    await prologue.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('How much do you want to see?')).toBeVisible();
    await page.getByRole('button', { name: /^Continue with/ }).click();
    await page.getByRole('button', { name: 'Skip the tour' }).click();
    await page.getByRole('button', { name: /Male/ }).click();
    await page.getByText('Azure Wood Scripture').first().click();
    await page.getByText('Jian Cultivation').first().click();
    await page.getByRole('textbox', { name: 'Your name' }).fill('Test Cultivator');
    await page.getByRole('button', { name: 'Begin cultivating' }).click();
    // Then, the moment they begin, their own origin's opening, before the game's tour. The prologue
    // read on the creation screen is not told twice.
    await expect(page.locator('.story-stage')).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'The top of the ladder' })).toHaveCount(0);
    await expect(page.locator('.spotlight')).toHaveCount(0);
    await readStory(page);
    await expect(page.getByRole('button', { name: 'Skip the tour' })).toBeVisible();
  });

  test('a new cultivator is asked how much they want to see, before anything else', async ({ page }) => {
    await enter(page);
    await expect(page.getByRole('heading', { name: 'Who Are You?' })).toBeVisible();
    await readStory(page);

    // First question, on the creation screen itself. It changes what every page after it looks
    // like, the creation screen included, so asking later would mean the first impression is of an
    // interface nobody chose.
    const picker = page.getByRole('dialog');
    await expect(picker.getByText('How much do you want to see?')).toBeVisible();
    for (const name of ['Simple', 'Standard', 'Everything']) {
      await expect(picker.getByRole('button', { name: new RegExp(`^${name}`) })).toBeVisible();
    }
    await picker.getByRole('button', { name: /^Simple/ }).click();
    await picker.getByRole('button', { name: /^Continue with/ }).click();
    expect(await page.evaluate(() => document.documentElement.dataset.detail)).toBe('simple');
  });

  test('character creation walks you through its five choices, and waits for each one', async ({ page }) => {
    await enter(page);
    await readStory(page);
    await page.getByRole('button', { name: /^Continue with/ }).click();
    await expect(page.getByText('Before your first breath')).toBeVisible();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByText('Your spiritual root')).toBeVisible();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();

    // The manual step waits for a manual — picking the real one, under the dim, is what moves on.
    await expect(page.getByText('Choose a manual')).toBeVisible();
    await page.locator('[data-tour="manual"] button.card').first().click();
    await expect(page.getByText('Choose how you fight')).toBeVisible();
    await page.locator('[data-tour="path"] button.card').first().click();
    await expect(page.getByText('Who are you?', { exact: true })).toBeVisible();
    await page.locator('[data-tour="gender"] button.card').first().click();
    await expect(page.getByText('And your name')).toBeVisible();

    // And the choices it waited for were actually made.
    await expect(page.locator('[data-tour="manual"] button.card[aria-pressed="true"]')).toHaveCount(1);
  });

  test('the creation tour does not come back once it is done', async ({ page }) => {
    await enter(page);
    await readStory(page);
    await page.getByRole('button', { name: /^Continue with/ }).click();
    await page.getByRole('button', { name: 'Skip the tour' }).click();
    await expect(page.locator('.spotlight')).toHaveCount(0);
  });

  test('the tour points at things, and the thing it points at still works', async ({ page }) => {
    await createCharacter(page);

    // Step one has nothing to point at, so the whole screen dims.
    await expect(page.locator('.spotlight-scrim')).toBeVisible();
    await expect(page.getByText('This is a game about sitting still')).toBeVisible();
    await page.getByRole('button', { name: 'Next', exact: true }).click();

    // Step two points at the Meditate button: a ring appears, and the real button underneath is
    // still clickable — which is the whole mechanism. Pressing it is what advances the step.
    await expect(page.locator('.spotlight-ring')).toBeVisible();
    const meditate = page.locator('[data-tour="meditate"]');
    await expect(meditate).toBeVisible();
    await meditate.click();
    await expect(meditate, 'the highlighted control did nothing when pressed').toHaveText(/Stop meditating/);
    // Then the next goal, which now that meditation is running names the stage it is filling and
    // about how long that will take: a real goal, not a placeholder.
    await expect(page.getByText('What to aim for')).toBeVisible();
    const goal = page.locator('.next-goal');
    await expect(goal).toContainText(/Reach|Prepare/);
    await expect(goal).toContainText(/about|under a minute/);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByText('Your body, at a glance')).toBeVisible();
  });

  test('the tour can be left at any point, and does not come back', async ({ page }) => {
    await createCharacter(page);
    await page.getByRole('button', { name: 'Skip the tour' }).click();
    await expect(page.locator('.spotlight')).toHaveCount(0);

    await page.reload();
    // The main menu comes first on every load (roadmap stage 37).
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.spotlight')).toHaveCount(0);
  });

  test('a new cultivator gets a sidebar they can read in one glance', async ({ page }) => {
    await createCharacter(page);
    await pastTheOpening(page);
    await clearCards(page);

    const items = await (await sections(page)).getByRole('button').count();
    expect(items, `the opening sidebar has ${items} entries`).toBeLessThan(8);
    expect(items, 'the sidebar is empty, which is not paced, it is broken').toBeGreaterThan(2);
  });

  test('a page says what it is for the first time you stand on it, once', async ({ page }) => {
    await createCharacter(page);
    await pastTheOpening(page);
    await clearCards(page);

    await (await sections(page)).getByRole('button', { name: 'Character' }).click();
    const intro = page.locator('.intro-card');
    await expect(intro).toBeVisible();
    await expect(intro.getByText('Start here')).toBeVisible();
    await intro.getByRole('button', { name: 'Got it' }).click();
    await expect(intro).toBeHidden();

    // And it stays gone across a visit to somewhere else and back.
    await (await sections(page)).getByRole('button', { name: 'Cultivation' }).click();
    await (await sections(page)).getByRole('button', { name: 'Character' }).click();
    await expect(page.locator('.intro-card')).toBeHidden();
  });

  test('an existing save keeps every page and is told nothing at all', async ({ page }) => {
    // The one that matters. A cultivator at Spirit Severing has earned all of this; the update
    // must not take any of it back, and must not greet them with a wall of announcements.
    await enter(page, oldSave());
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });

    const away = page.getByRole('dialog');
    if (await away.isVisible().catch(() => false)) {
      // The offline-progress summary is fine and expected. A reveal card is not.
      await expect(away.getByText('doors open')).toHaveCount(0);
      await expect(away.getByText('A door opens')).toHaveCount(0);
      await away.getByRole('button', { name: 'Close' }).click();
    }

    const items = await (await sections(page)).getByRole('button').count();
    expect(items, `an established cultivator sees only ${items} sections`).toBeGreaterThan(25);

    // Nor is anything explained to somebody who worked it out for themselves.
    await expect(page.locator('.intro-card')).toHaveCount(0);
  });

  test('every page in the table is reachable from the sidebar once it has opened', async ({ page }) => {
    await enter(page, oldSave());
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    const away = page.getByRole('dialog');
    if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();

    const labels = await (await sections(page)).getByRole('button').allInnerTexts();
    const shown = labels.map((t) => t.split(/\r?\n/)[0].trim());
    // Policies, Gu Cultivation and Universe can legitimately be absent: Gu needs a Beast Taming
    // level this save may not have, and the Universe needs Dao Ancestor, the last realm, which this
    // save is far below. Everything else in the table should be on screen.
    const missing = UNLOCKS.map((u) => u.name)
      .filter((name) => name !== 'Gu Cultivation' && name !== 'Universe')
      // "Sects" becomes "Sect" once you belong to one; match on the stem.
      .filter((name) => !shown.some((s) => s.startsWith(name) || name.startsWith(s)));
    expect(missing, 'pages in the reveal table that never appear in the sidebar').toEqual([]);
  });
});
