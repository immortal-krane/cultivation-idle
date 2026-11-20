import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Moving a queued job earlier glides the two rows that swap, once. The glide measured rows with
// getBoundingClientRect, which counts the glide still running, so every game tick sent the rows
// further the other way: the queue shook harder and harder and the page jumped (Penguin, unknownMM13).

const KEY = 'ascendant-dao:local:0';

test('moving a queued job earlier glides two rows once, and the queue keeps still after', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  delete save.sum;
  save.activityQueue = [];
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item', { hasText: 'Combat' }).first().click();

  await page.evaluate(() => {
    const g = (window as unknown as { __game: { queueTimed: (a: string, h: number) => boolean } }).__game;
    for (const a of ['meditate', 'temper', 'nurtureSoul', 'refineDantian']) g.queueTimed(a, 1);
  });
  const queue = page.locator('details.work-queue');
  await queue.evaluate((d) => ((d as HTMLDetailsElement).open = true));
  await expect(queue.getByRole('button', { name: 'Move Refine your dantian earlier' })).toBeVisible();

  await page.evaluate(() => {
    const w = window as unknown as { __glides: number[] };
    w.__glides = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, frames, opts) {
      const first = (frames as Keyframe[])[0]?.transform;
      const m = typeof first === 'string' ? /translateY\((-?[\d.]+)px\)/.exec(first) : null;
      if (m) w.__glides.push(Number(m[1]));
      return animate.call(this, frames, opts);
    };
  });
  await queue.getByRole('button', { name: 'Move Refine your dantian earlier' }).click();
  // Several game ticks re-render the queue meanwhile.
  await page.waitForTimeout(2500);
  const glides = await page.evaluate(() => (window as unknown as { __glides: number[] }).__glides);
  expect(glides, JSON.stringify(glides)).toHaveLength(2);
  for (const dy of glides) expect(Math.abs(dy)).toBeLessThan(150);
});
