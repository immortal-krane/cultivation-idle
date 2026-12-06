import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { leaveButton, openWorld, walk } from './walking';

// The tribulation faced in person (Roadmap stage 2): the storm overhead in the walk, its count, and
// leaving it, which lets the rest strike in full. The rules are unit tests (src/engine/storm.test.ts,
// src/world3d/storm.test.ts); this checks the parts only a browser can.

test.describe('a storm faced in person', () => {
  test.describe.configure({ timeout: 120_000 });

  test('is offered beside the breakthrough wherever there is a tribulation to meet', async ({ page }) => {
    // The page-walker's cultivator stands at the peak of Spirit Severing, settled: the next realm has a storm.
    const save = readFileSync('e2e/.shot-save.json', 'utf8');
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['ascendant-dao:local:0', save] as const);
    await page.goto('/');
    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    const away = page.getByRole('dialog');
    if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('button', { name: 'Attempt breakthrough' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Face it in person/ })).toBeVisible();
    await expect(page.getByText(/only\s+grazes you/)).toBeVisible();
  });

  test('counts its bolts, will not be left at the first asking, and ends in its verdict', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    // The Void Refinement storm, gathered overhead as the breakthrough panel's button would leave it.
    await page.evaluate(() => {
      const g = (window as unknown as { __game: { state: { storm: unknown; player: { hp: number } }; commit: () => void } }).__game;
      (g.state as unknown as { bank: Record<string, number> }).bank.disc_tribulationWarding = 1;
      g.state.storm = { target: 6, chance: 0.8, wrath: 1, bolt: 0, hp: g.state.player.hp, healsUsed: 0, companionSaved: false, bolts: [], array: null, treasuresUsed: [], raised: null };
      g.commit();
    });
    const storm = page.getByRole('region', { name: 'Heavenly tribulation' });
    await expect(storm).toContainText(/bolt 1 of \d+/);
    // The array planted where you stand, and a treasure raised (the page-walker carries three).
    await storm.getByRole('button', { name: /Plant your array/ }).click();
    await expect(storm).toContainText('Your array stands');
    await storm.getByRole('button', { name: /Raise a treasure/ }).click();
    // Held up, or already spent on a bolt that came at once (a slow machine's frames are long).
    await expect
      .poll(() =>
        page.evaluate(() => {
          const st = (window as unknown as { __game: { state: { storm: { raised: number | null; treasuresUsed: number[] } | null } } }).__game.state.storm;
          return !!st && (st.raised !== null || st.treasuresUsed.length > 0);
        }),
      )
      .toBe(true);
    // Nothing to go into or talk to with heaven overhead.
    await expect(page.locator('.walk-door')).toHaveCount(0);

    // On a phone Leave waits in the menu beside the corner map, which stays open after the warning.
    const leave = await leaveButton(page);
    await leave.click();
    // The first asking only warns (a bolt landing at once can replace the warning on a slow machine,
    // so the test asks only that the walk is still open).
    await expect(page.locator('.walk-mode')).toHaveCount(1);
    expect(await page.evaluate(() => !!(window as unknown as { __game: { state: { storm: unknown } } }).__game.state.storm)).toBe(true);
    await leave.click();
    // The rest strikes out, and the tribulation's own scene gives the verdict.
    await expect(page.getByRole('dialog', { name: /Tribulation of Void Refinement/ })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __game: { state: { storm: unknown } } }).__game.state.storm)).toBeNull();
  });
});
