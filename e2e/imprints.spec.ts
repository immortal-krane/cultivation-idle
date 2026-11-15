import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// The imprint tree is one size on every screen: the board is a window onto it, and zooming moves the
// nodes apart without making them or their words any larger (the owner's ask).

function save(): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  s.legacy.lives = 3;
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  return JSON.stringify(s);
}

const measure = (page: Page) =>
  page.evaluate(() => {
    const boxes = [...document.querySelectorAll('.imprint-node')].map((e) => e.getBoundingClientRect());
    const centres = boxes.map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));
    let closest = Infinity;
    centres.forEach((a, i) => centres.slice(i + 1).forEach((b) => (closest = Math.min(closest, Math.hypot(a.x - b.x, a.y - b.y)))));
    return { node: boxes[0].width, word: document.querySelector('.imprint-branch')!.getBoundingClientRect().height, closest };
  });

test('the tree keeps its size, and zooming only spreads it', async ({ page }) => {
  await page.addInitScript(
    ([k, v, sk]) => {
      localStorage.setItem(k, v);
      localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
    },
    ['ascendant-dao:local:0', save(), 'ascendant-dao:settings:v1'] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  await expect(page.getByRole('navigation', { name: 'Sections' }).or(menu).first()).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Continue cultivating' }).click();
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Legacy' }).click();
  await expect(page.locator('.imprint-node').first()).toBeVisible();

  const start = await measure(page);
  expect(start.node).toBeCloseTo(40, 1);
  expect(start.closest).toBeGreaterThanOrEqual(70);

  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect.poll(async () => (await measure(page)).closest).toBeGreaterThan(start.closest);
  const closer = await measure(page);
  expect(closer.node).toBeCloseTo(start.node, 1);
  expect(closer.word).toBeCloseTo(start.word, 1);

  await page.getByRole('button', { name: 'Back to the soul' }).click();
  await expect.poll(async () => Math.round((await measure(page)).closest)).toBe(Math.round(start.closest));
});

// The 2026-11-14 tree review: an overview of the whole tree, branch buttons that go to their branch,
// affordable upgrades marked on the board, and an engraving that says what it gave.
test('the whole tree at once, branches gone to, and an engraving that says what it gave', async ({ page }) => {
  const s = JSON.parse(save());
  s.legacy.imprints = 5000;
  s.legacy.perks = { cultivationMemory: 1 };
  await page.addInitScript(
    ([k, v, sk]) => {
      localStorage.setItem(k, v);
      localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
    },
    ['ascendant-dao:local:0', JSON.stringify(s), 'ascendant-dao:settings:v1'] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  await expect(page.getByRole('navigation', { name: 'Sections' }).or(menu).first()).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Continue cultivating' }).click();
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Legacy' }).click();
  await expect(page.locator('.imprint-node').first()).toBeVisible();

  // Its next rank affordable: marked on the board.
  await expect(page.locator('.imprint-node.can-raise')).toHaveCount(1);

  // The whole tree: every node inside the board.
  await page.getByRole('button', { name: 'See the whole tree' }).click();
  const board = (await page.getByRole('group', { name: 'The imprint tree' }).boundingBox())!;
  await expect
    .poll(() =>
      page.evaluate(
        (b) => [...document.querySelectorAll('.imprint-node')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < b.x - 2 || r.right > b.x + b.width + 2 || r.top < b.y - 2 || r.bottom > b.y + b.height + 2; }).length,
        board,
      ),
    )
    .toBe(0);

  // A branch button goes to its branch.
  const canvas = page.locator('.imprint-canvas');
  const before = await canvas.getAttribute('style');
  await page.getByRole('group', { name: 'Go to one branch' }).getByRole('button', { name: 'Crafts' }).click();
  await expect.poll(() => canvas.getAttribute('style')).not.toBe(before);

  // Engrave the node's next rank and be told what it gave.
  await page.locator('.imprint-node.can-raise').dispatchEvent('click');
  const where = page.getByRole('dialog').or(page.locator('.imprint-inspector'));
  await where.getByRole('button', { name: /^Engrave for / }).click();
  await expect(page.getByRole('status').filter({ hasText: /engraved, rank 2/ })).toBeVisible();
});
