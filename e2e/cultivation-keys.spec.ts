import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// Space on the Cultivation page (audit AD-0060). While you meditate, Space guides qi from anywhere on
// the page. It used to do so whatever held the keyboard focus: Space on "Stop meditating" did not
// stop, Space on a fold's heading did not open it, and each counted as a failed Guide press. A
// button, fold or link that holds the keyboard focus now keeps its own Space. A control the mouse
// merely clicked is not that: the focus rests on the last thing clicked (the menu's "Cultivation"
// button, a pill's "Take"), and Space there still means Guide Qi.

const KEY = 'ascendant-dao:local:0';

type Game = {
  state: {
    action: { type: string } | null;
    stats: { misguides?: number; resonances?: number };
    circulation: { lapProgress: number; guided: number[] };
  };
  guide: (touch?: boolean) => unknown;
};
type Watched = { __game: Game; __guides: number };

/** The page-walker's cultivator, meditating, on the Cultivation page with Guide Qi ready. */
async function open(page: Page) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8')) as { lastUpdate: number; action: unknown };
  save.lastUpdate = Date.now();
  save.action = { type: 'meditate' };
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 3; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  await expect(page.getByRole('button', { name: /Guide Qi/ })).toBeEnabled();
  // Every Guide press the page makes from here on is counted, whatever the engine makes of it (a
  // second press at the same acupoint is ignored, and would hide a press made twice).
  await page.evaluate(() => {
    const w = window as unknown as Watched;
    const real = w.__game.guide.bind(w.__game);
    w.__guides = 0;
    w.__game.guide = (touch) => {
      w.__guides++;
      return real(touch);
    };
  });
}

/**
 * How things stand: Guide presses made, how many the engine judged (in time or not), and missteps.
 * First the pulse is put between two acupoints with none yet guided this lap, so that a press made
 * now is judged, and judged a misstep unless the machine dawdles: a press that should not have
 * happened shows in every number.
 */
async function tally(page: Page, ready = true) {
  return page.evaluate((ready) => {
    const w = window as unknown as Watched;
    const { stats, circulation, action } = w.__game.state;
    if (ready) {
      circulation.lapProgress = 0.45;
      circulation.guided = [];
    }
    const missteps = stats.misguides ?? 0;
    return { guides: w.__guides, judged: missteps + (stats.resonances ?? 0), missteps, meditating: action?.type === 'meditate' };
  }, ready);
}

test.describe('Space on the Cultivation page', () => {
  test.describe.configure({ timeout: 120_000 });

  test('presses "Stop meditating" when it holds the keyboard focus, and is not a Guide press', async ({ page }) => {
    await open(page);
    const before = await tally(page);
    expect(before.meditating).toBe(true);
    await page.getByRole('button', { name: 'Stop meditating' }).focus();
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: 'Enter meditation' })).toBeVisible();
    const after = await tally(page, false);
    expect(after.meditating).toBe(false);
    expect(after.guides, 'Space on a focused button also made a Guide press').toBe(before.guides);
    expect(after.missteps, 'Space on a focused button counted as a misstep').toBe(before.missteps);
  });

  test('opens a fold whose heading holds the keyboard focus, and is not a Guide press', async ({ page }) => {
    await open(page);
    const fold = page.locator('details.cult-speed');
    await expect(fold).not.toHaveAttribute('open', '');
    const before = await tally(page);
    await fold.locator('> summary').focus();
    await page.keyboard.press('Space');
    await expect(fold).toHaveAttribute('open', '');
    const after = await tally(page, false);
    expect(after.guides, 'Space on a focused fold heading also made a Guide press').toBe(before.guides);
    expect(after.missteps, 'Space on a focused fold heading counted as a misstep').toBe(before.missteps);
    expect(after.meditating).toBe(true);
  });

  test('guides qi when nothing holds the focus, as before', async ({ page }) => {
    await open(page);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    const before = await tally(page);
    await page.keyboard.press('Space');
    await expect.poll(async () => (await tally(page, false)).guides).toBe(before.guides + 1);
    const after = await tally(page, false);
    expect(after.judged, 'the press was made but the engine did not judge it').toBe(before.judged + 1);
    expect(after.meditating).toBe(true);
  });

  test('on the Guide Qi button itself, one press of Space is one Guide press', async ({ page }) => {
    await open(page);
    const before = await tally(page);
    await page.getByRole('button', { name: /Guide Qi/ }).focus();
    await page.keyboard.press('Space');
    await expect.poll(async () => (await tally(page, false)).guides).toBe(before.guides + 1);
    // Time for a second one to arrive, were the key coming back up to press the button again.
    await page.waitForTimeout(300);
    const after = await tally(page, false);
    expect(after.guides, 'one Space on Guide Qi made more than one Guide press').toBe(before.guides + 1);
    expect(after.judged).toBe(before.judged + 1);
  });

  test('still guides qi on arriving by the menu, where the click leaves the focus', async ({ page }, info) => {
    test.skip(info.project.name.startsWith('phone'), 'a phone’s menu is a drawer that closes behind the press');
    await open(page);
    const menu = page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Cultivation' }).first();
    await menu.click();
    await expect(menu).toBeFocused();
    const before = await tally(page);
    await page.keyboard.press('Space');
    await expect.poll(async () => (await tally(page, false)).guides).toBe(before.guides + 1);
    expect((await tally(page, false)).meditating).toBe(true);
  });

  test('still guides qi after a mouse click has left the focus on a control', async ({ page }) => {
    await open(page);
    // A fold opened with the mouse keeps the focus on its heading. Space after that is the player
    // guiding, as it always was: it neither shuts the fold again nor goes unheard.
    const fold = page.locator('details.cult-speed');
    const heading = fold.locator('> summary');
    await heading.click();
    await expect(fold).toHaveAttribute('open', '');
    await expect(heading).toBeFocused();
    const before = await tally(page);
    await page.keyboard.press('Space');
    await expect.poll(async () => (await tally(page, false)).guides).toBe(before.guides + 1);
    await expect(fold).toHaveAttribute('open', '');
    // Reached again with the keyboard, the same heading has its own Space back.
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(heading).toBeFocused();
    const held = await tally(page);
    await page.keyboard.press('Space');
    await expect(fold).not.toHaveAttribute('open', '');
    expect((await tally(page, false)).guides).toBe(held.guides);
  });
});
