import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The profession pages.
//
// Every fold in the game now starts closed (the player asked for it), so these check the closed
// state and the marker that replaces the open one, not just that folding happens at all.
//
// Every one of them was a single ungrouped grid of recipe cards. Artifact Forging was the worst at
// 7,413px and 116 cards, and it got there because the immortal recipes tripled it without anybody
// looking at the page afterwards. Recipes are now folded into level bands, with the band holding
// your current level open — the same shape the Techniques page uses to hold 478 cards in 2,000px.

const KEY = 'ascendant-dao:local:0';

function cultivator(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  return JSON.stringify(save);
}

async function openSkill(page: Page, label: string) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, cultivator()] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: label, exact: false }).first().click();
  // The page is a download of its own (ui/lazyPart.tsx): nothing on it can be counted until it is here.
  await expect(page.locator('#main .skill-standing').first()).toBeVisible({ timeout: 30_000 });
}

test.describe('the profession pages', () => {
  test('the longest one is a page rather than a wall', async ({ page }) => {
    await openSkill(page, 'Artifact Forging');
    const height = await page.locator('#main').evaluate((el) => el.scrollHeight);
    // Cards tile three-up on a desktop and stack on a phone, so the bound has to know which it is
    // looking at. It was 7,413px on a desktop when all 116 were in one grid.
    const width = page.viewportSize()?.width ?? 1280;
    const ceiling = width >= 700 ? 3000 : 5000;
    expect(height, `Artifact Forging is ${height}px tall at ${width}px wide`).toBeLessThan(ceiling);
  });

  test('arrives with every band closed, and says which one you are standing in', async ({ page }) => {
    await openSkill(page, 'Artifact Forging');
    const folds = page.locator('#main details');
    expect(await folds.count()).toBeGreaterThan(2);
    await expect(page.locator('#main details[open]'), 'a fold decided to open itself').toHaveCount(0);

    // Closed is not the same as unfindable: the band holding your level is marked.
    const here = page.locator('#main .fold-here');
    await expect(here).toHaveCount(1);
    const label = await page.locator('#main details').filter({ has: page.locator('.fold-here') }).locator('.venue-title').innerText();
    const [lo, hi] = label.match(/\d+/g)!.map(Number);
    const level = Number((await page.locator('.skill-standing strong').first().innerText()).match(/\d+/)![0]);
    expect(level, `level ${level} is not inside the marked band ${lo}-${hi}`).toBeGreaterThanOrEqual(lo);
    expect(level).toBeLessThanOrEqual(hi);
  });

  test('every recipe is still reachable, just folded', async ({ page }) => {
    await openSkill(page, 'Artifact Forging');
    // Folded is not gone. A closed band holds no cards now (they are made when it is opened, a page
    // at a time: 432 of them cost over a second to show six headings), so reachable is proved the
    // way a player reaches them: open a band, and ask for more until there is no more to ask for.
    await expect(page.locator('#main details:not(.work-queue) .card'), 'a closed band drew its cards anyway').toHaveCount(0);
    await page.locator('#main details summary').first().click();
    await expect(page.locator('#main details[open]')).toHaveCount(1);
    await expect(page.locator('#main details[open] .card').first()).toBeVisible();
    await page.locator('#main details summary').nth(1).click();
    await expect(page.locator('#main details[open]'), 'opening a second band shut the first').toHaveCount(2);

    // Every band open and every page asked for: all the recipes are there.
    const bands = page.locator('#main details:not(.work-queue)').filter({ has: page.locator('.venue-title', { hasText: /^Levels / }) });
    const n = await bands.count();
    for (let i = 0; i < n; i++) {
      if (!(await bands.nth(i).evaluate((el) => (el as HTMLDetailsElement).open))) await bands.nth(i).locator('> summary').click();
      const more = bands.nth(i).getByRole('button', { name: /^Show \d+ more/ });
      while (await more.count()) await more.click();
    }
    const total = await bands.locator('.card').count();
    expect(total, 'recipes disappeared rather than folding').toBeGreaterThan(100);
  });

  // Short pages were once shown whole. The owner asked for Woodcutting to have sections like Herb
  // Gathering, and every profession now runs to 120 (past 99 in the immortal realms), so every page
  // is folded the same way.
  test('woodcutting is in the same level sections as herb gathering, to 120', async ({ page }) => {
    await openSkill(page, 'Spirit Woodcutting');
    // The level sections; the work queue folds the same way but is not one.
    // ("Your level here", the fold at the foot with what the level is worth, is not one either.)
    const titles = (await page.locator('#main details:not(.work-queue) .venue-title').allInnerTexts()).filter((t) => t.trim() !== 'Your level here');
    expect(titles.map((t) => t.replace(/\s*you are here/, '').trim())).toEqual(['Levels 1–20', 'Levels 21–40', 'Levels 41–60', 'Levels 61–80', 'Levels 81–100', 'Levels 101–120']);
  });

  test('a recipe is a button, so a keyboard can start one', async ({ page }) => {
    await openSkill(page, 'Herb Gathering');
    // Bands start closed now, so one has to be opened before there is anything on screen to focus:
    // a card in a folded band is in the document but not visible, and focusing something nobody
    // can see proves nothing.
    await page.locator('#main details:not(.work-queue) summary').first().click();
    const first = page.locator('#main details[open] button.card').first();
    await expect(first).toBeVisible();
    await first.focus();
    await expect(first).toBeFocused();
    // And Enter on it does what a click does.
    await first.press('Enter');
    await expect(page.locator('#main details[open] button.card.active').first()).toBeVisible();
  });

  test('a phone opens Alchemy on a recipe group it can press, and a job in hand comes first', async ({ page }) => {
    // 390 x 844: the first recipe group began at y=833, under the xp bar and the setup (2026-11-25).
    await page.setViewportSize({ width: 390, height: 844 });
    await openSkill(page, 'Alchemy');
    const first = page.locator('main details > summary').filter({ hasText: /^Levels 1/ }).first();
    await expect(first).toBeVisible();
    const box = (await first.boundingBox())!;
    expect(box.y + box.height, 'the first recipe group is inside the first screen').toBeLessThanOrEqual(844);
    // The xp and the setup are still on the page, under the recipes.
    const recipes = (await page.locator('.recipe-find').boundingBox())!;
    const level = (await page.locator('.skill-standing').boundingBox())!;
    expect(level.y).toBeGreaterThan(recipes.y);
  });
});

