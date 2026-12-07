import type { FrameLocator, Page } from '@playwright/test';

// Shared by every test that makes a cultivator: the story's painted scenes come first now (the
// owner, 2026-10-27), on the creation screen and again the moment the cultivator begins, before the
// detail question, the tours and every other window (src/ui/StoryWindow.tsx).

/**
 * Read through every story scene on screen, taking the first choice of any choice. `at` is where
 * the game is (a page, or the itch build's frame); a next chapter is queued on the game's next tick,
 * so it waits a moment after each before deciding the story is done.
 */
export async function readStory(page: Page, at: Page | FrameLocator = page, settle = 1200) {
  const scene = at.locator('.story-stage');
  for (let i = 0; i < 12; i++) {
    // A scene can come up a moment after the screen it opens over, as the next one does after the last.
    if (!(await scene.isVisible().catch(() => false))) {
      await page.waitForTimeout(settle);
      if (!(await scene.isVisible().catch(() => false))) return;
    }
    const all = scene.getByRole('button', { name: 'Read it all' });
    if (await all.isVisible().catch(() => false)) await all.click();
    // A decision's answers stand inert for a moment as they appear (StoryWindow ARMING_MS).
    const choice = scene.locator('[data-choices]:not([data-arming]) .story-option:not([disabled])').first();
    if (await scene.locator('[data-choices]').isVisible().catch(() => false)) await choice.click();
    await scene.getByRole('button', { name: 'Next' }).click();
  }
}
