import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// How much of itself the interface shows (src/data/detail.ts).
//
// Three levels: Simple, Standard and Everything. The claim being tested is not "the classes are
// applied" — a class that hides nothing applies perfectly well. It is that the Simple interface is
// actually, measurably smaller than the full one, on every page, and that nothing is left broken
// on the way down: no panel reduced to a bare heading, no control taken away, nothing hidden at
// Standard that is still hidden at Everything.
//
// The measurement is the visible text of #main, because that is what a player is confronted with.

const KEY = 'ascendant-dao:local:0';
const SETTINGS = 'ascendant-dao:settings:v1';

/** A cultivator far enough in that every page has something on it. */
function save(): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  return JSON.stringify(s);
}

async function enter(page: Page) {
  await page.addInitScript(
    ([k, v, sk]) => {
      localStorage.setItem(k, v);
      // Guidance off and a level already chosen, so no opening stands between the test and a page.
      localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
    },
    [KEY, save(), SETTINGS] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
  // A quiet absence is a line over the page instead (ui/AwayHeadline.tsx): put away, so it is not
  // counted as part of every page measured below.
  const note = page.getByRole('button', { name: 'Put this away' });
  if (await note.isVisible().catch(() => false)) await note.click();
}

/** Switch level without going through the UI, so a page under test is not navigated away from. */
async function setDetail(page: Page, level: 1 | 2 | 3) {
  await page.evaluate((l) => {
    const raw = JSON.parse(localStorage.getItem('ascendant-dao:settings:v1') ?? '{}');
    localStorage.setItem('ascendant-dao:settings:v1', JSON.stringify({ ...raw, detail: l, detailChosen: true }));
    document.documentElement.dataset.detail = l === 1 ? 'simple' : l === 2 ? 'standard' : 'full';
  }, level);
  // A repaint, so the measurement below sees the new layout rather than the old one.
  await page.waitForTimeout(120);
}

/** The away-summary reappears after every reload of an idle game. Step past it. */
async function dismissAway(page: Page) {
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: /Close|Continue cultivating/ }).first().click();
  // A quiet absence is a line over the page rather than a window (ui/AwayHeadline.tsx): put it away
  // too, or the same line is counted on every page at every level.
  const note = page.getByRole('button', { name: 'Put this away' });
  if (await note.isVisible().catch(() => false)) await note.click();
}

async function mainText(page: Page): Promise<string> {
  return page.locator('#main').innerText();
}

/**
 * How much text is in the fullest card on the page, or 0 if the page is not made of cards.
 *
 * The fullest rather than the first: the first card on a profession page is often a locked one,
 * which is two lines and a padlock and says nothing about how dense the page feels. The card a
 * player reads is the one with everything on it.
 */
async function biggestCard(page: Page): Promise<number> {
  return page.evaluate(() =>
    [...document.querySelectorAll('#main .card')]
      .filter((c) => (c as HTMLElement).offsetParent !== null)
      .reduce((max, c) => Math.max(max, (c as HTMLElement).innerText.length), 0),
  );
}

async function go(page: Page, label: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if ((await page.locator('.app.nav-open').count()) === 0 && (await menu.isVisible())) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: label, exact: false }).first().click();
}

/**
 * Boxes whose visible content is nothing but their own heading.
 *
 * Panels AND cards. A card is the same failure at a smaller scale: `ModifierList` is hidden at
 * Simple and it is the entire body of some cards, which would leave a bordered box with a name in
 * it and no reason to exist.
 */
async function hollowBoxes(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('#main .panel, #main .card')]
      .filter((el) => {
        const box = el as HTMLElement;
        if (box.offsetParent === null && getComputedStyle(box).position !== 'fixed') return false; // itself hidden: fine
        // Inside a closed fold. Browsers do not use display:none for this, so offsetParent is not
        // null and innerText comes back empty — which read as "hollow" and produced ninety false
        // reports from the Techniques page the first time this ran. Every fold in the game starts
        // closed now, so getting this wrong means the check looks at almost nothing.
        if (box.closest('details:not([open])')) return false;
        // A box inside another box is that box's content; judge the outer one.
        if (box.parentElement?.closest('.panel, .card')) return false;
        const heading = box.querySelector('h2, h3, strong')?.textContent?.trim() ?? '';
        const text = box.innerText.trim();
        const controls = box.querySelectorAll('button, input, select, textarea, a[href]').length;
        // A bar or a picture is content, even though it contributes no text: the level panel on a
        // profession page is a heading and a filling bar, and that is a panel worth having.
        const graphics = box.querySelectorAll('.bar, img, svg, progress').length;
        return controls === 0 && graphics === 0 && (text === heading || text === '');
      })
      .map((el) => `${el.className.split(' ')[0]} "${el.querySelector('h2, h3, strong')?.textContent?.trim() || '(untitled)'}"`),
  );
}

/** Every section in the sidebar, by label. */
async function everySection(page: Page): Promise<string[]> {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if ((await page.locator('.app.nav-open').count()) === 0 && (await menu.isVisible())) await menu.click();
  const labels = await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item').allInnerTexts();
  return labels.map((t) => t.split(/\r?\n/)[0].trim()).filter(Boolean);
}

/** Below this many characters at Everything, a page is already a screen and is exempt. */
const SHORT_ENOUGH = 1_000;

// The pages worth measuring: where a new player spends their time, plus the densest ones in the
// game. Named by their sidebar label.
const PAGES = ['Qi Cultivation', 'Combat', 'Character', 'Storage Ring', 'Herb Gathering', 'Artifact Forging', 'Meridians', 'Dao'];

test.describe('how much of itself the interface shows', () => {
  test('the classes reach the document at all, so nothing below passes by looking at nothing', async ({ page }) => {
    await enter(page);
    const tagged = await page.evaluate(() => document.querySelectorAll('.detail-2, .detail-3').length);
    expect(tagged, 'no element on the opening page is marked with a detail level').toBeGreaterThan(3);
    await setDetail(page, 1);
    expect(await page.evaluate(() => document.documentElement.dataset.detail)).toBe('simple');
  });

  test('Simple really is smaller, on every page, and Standard sits between', async ({ page }) => {
    await enter(page);
    const report: string[] = [];
    const tooSmall: string[] = [];

    const cardCut = new Map<string, number>();
    for (const label of PAGES) {
      await go(page, label);
      await setDetail(page, 3);
      const full = (await mainText(page)).length;
      const cardFull = await biggestCard(page);
      await setDetail(page, 2);
      const standard = (await mainText(page)).length;
      await setDetail(page, 1);
      const simple = (await mainText(page)).length;
      const cardSimple = await biggestCard(page);
      if (cardFull > 0) cardCut.set(label, Math.round((1 - cardSimple / cardFull) * 100));

      const cut = Math.round((1 - simple / full) * 100);
      const card = cardCut.get(label) ?? 0;
      report.push(`${label}: ${full} → ${standard} → ${simple} (${cut}% of the page, ${card}% of a card)`);

      // Nested, always: anything Standard hides, Simple hides too.
      expect(simple, `${label}: Simple shows more than Standard`).toBeLessThanOrEqual(standard);
      expect(standard, `${label}: Standard shows more than Everything`).toBeLessThanOrEqual(full);

      // And the cut has to be worth making. A setting that removes four characters is a lie.
      //
      // Two ways to clear it, because a page is not always the right unit. On a page of prose and
      // panels, the page total is what a player is confronted with. On a grid of a hundred recipe
      // cards it is not: most of that text is names and ingredient lists, which are the content
      // and must never be hidden, and the density a player actually feels is the density of one
      // card. Artifact Forging drops 9% of its page and 29% of a card, and the card is the honest
      // figure — its recipes lost their interval, xp, bonus chance, comprehension bar and quality
      // forecast, and kept every ingredient.
      //
      // Short pages are exempt outright. The Storage Ring is a grid of item tiles in 780
      // characters, which is already a screen somebody takes in whole.
      if (full >= SHORT_ENOUGH && cut < 15 && card < 25) {
        tooSmall.push(`${label} drops only ${cut}% of the page and ${card}% of a card`);
      }
    }

    console.log(report.join('\n'));
    expect(tooSmall, 'pages where Simple is barely different from Everything').toEqual([]);
  });

  test('nothing anywhere is reduced to an empty box', async ({ page }) => {
    // Every page in the sidebar, not the eight measured above: the hollow-box failure is caused by
    // a tag somebody added to a component, and it lands on whatever page happens to use it.
    // Every page: 15s alone, 42-60s beside the software-drawn 3D tests.
    test.setTimeout(150_000);
    await enter(page);
    const found: string[] = [];
    for (const label of await everySection(page)) {
      await go(page, label);
      for (const level of [1, 2] as const) {
        await setDetail(page, level);
        for (const name of await hollowBoxes(page)) found.push(`${label} at level ${level}: ${name} has a heading and nothing else`);
      }
    }
    expect(found, 'boxes left hollow by the detail setting').toEqual([]);
  });

  test('no control is ever taken away, on any page, at any level', async ({ page }) => {
    // Every page at three levels: 15s alone, and 46-60s beside the software-drawn 3D tests.
    test.setTimeout(150_000);
    await enter(page);
    // Hiding a number is the point. Hiding a button is a player who cannot play.
    const lost: string[] = [];
    for (const label of await everySection(page)) {
      await go(page, label);
      await setDetail(page, 3);
      const full = await page.locator('#main button:visible').count();
      await setDetail(page, 1);
      const simple = await page.locator('#main button:visible').count();
      if (simple !== full) lost.push(`${label}: ${simple} controls at Simple where Everything has ${full}`);
    }
    expect(lost, 'controls that disappear at a lower detail level').toEqual([]);
  });

  test('a player who has never chosen is shown the three, and the choice sticks', async ({ page }) => {
    // Deliberately NOT through `enter`: its init script re-seeds the settings on every navigation,
    // which would quietly undo the choice this test is about.
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save()] as const);
    await page.goto('/');
    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();

    // The save says the opening is done, so the picker is reached through Settings rather than the
    // opening walk — the same three choices either way.
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    await dismissAway(page);
    await go(page, 'Settings');
    await page.getByRole('tab', { name: 'Guidance' }).click();
    const simple = page.getByRole('button', { name: /^Simple/ });
    await expect(simple).toBeVisible();
    await simple.click();
    await expect(simple).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.dataset.detail)).toBe('simple');

    await page.reload();
    // The main menu comes first on every load (roadmap stage 37).
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    expect(await page.evaluate(() => document.documentElement.dataset.detail), 'the choice did not survive a reload').toBe('simple');
  });

  test('Standard is the default, for a newcomer and for a settings file that predates the choice', async ({ page }) => {
    // Deliberately NOT through `enter`: its init script writes detail 3 on every navigation, which
    // would decide this test's answer for it. An earlier version of this test did exactly that and
    // passed no matter what the game did.
    await page.addInitScript(
      ([k, v, sk]) => {
        localStorage.setItem(k, v);
        localStorage.setItem(sk, JSON.stringify({ masterVolume: 0.5, muted: true }));
      },
      [KEY, save(), SETTINGS] as const,
    );
    await page.goto('/');
    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    expect(await page.evaluate(() => document.documentElement.dataset.detail)).toBe('standard');
  });
});
