import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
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
  await page.getByRole('tab', { name: /^Spend imprints/ }).click();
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
  await page.getByRole('tab', { name: /^Spend imprints/ }).click();
  await expect(page.locator('.imprint-node').first()).toBeVisible();

  // Its next rank affordable: marked on the board.
  await expect(page.locator('.imprint-node.can-raise')).toHaveCount(1);

  // The whole tree: every node inside the board.
  await page.getByRole('button', { name: 'See the whole tree' }).click();
  const board = (await page.getByRole('group', { name: 'The imprint tree' }).boundingBox())!;
  const controls = (await page.getByRole('group', { name: 'Zoom the tree' }).boundingBox())!;
  expect(controls.y).toBeGreaterThanOrEqual(board.y + board.height - 1);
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
  await page.getByRole('button', { name: 'Every branch' }).click();
  await expect(canvas).toHaveAttribute('style', /scale\(1\)/);

  // Engrave the node's next rank and be told what it gave.
  await page.locator('.imprint-node.can-raise').dispatchEvent('click');
  const where = page.getByRole('dialog').or(page.locator('.imprint-inspector'));
  await where.getByRole('button', { name: /^Engrave for / }).click();
  await expect(page.getByRole('status').filter({ hasText: /engraved, rank 2/ })).toBeVisible();
});

// What a life carries forward: chosen on the Legacy page, and taken up where it waits.
test('what you carry forward is chosen and taken up on a phone-sized page too', async ({ page }) => {
  const s = JSON.parse(save());
  s.legacy.perks = { soulBoundAbode: 1, discipleRemembers: 1, familiarOpponent: 1 };
  s.lineage.disciples = [{ uid: 7, name: 'Lin Shu', gender: 'female', grade: 'earth', realm: 1, progress: 0, taughtCount: 0, takenAt: 0, background: 'ashVillage', closeness: 70, read: 0, choice: null, timeDate: null }];
  s.legacy.carry = {
    life: {},
    picks: {},
    active: { disciple: { who: { name: 'Mei Ran', gender: 'female', grade: 'earth', nature: 'patient', closeness: 70, task: 'letter', origin: 'abode', startedSec: 0, dao: 'sword', daoPercent: 40 } } },
  };
  await page.addInitScript(
    ([k, v, sk]) => {
      if (!localStorage.getItem(k)) localStorage.setItem(k, v);
      localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
    },
    ['ascendant-dao:local:0', JSON.stringify(s), 'ascendant-dao:settings:v1'] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  const nav = page.getByRole('navigation', { name: 'Sections' });
  await expect(nav.or(menu).first()).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Continue cultivating' }).click();
  const go = async (name: string) => {
    if (await menu.isVisible()) await menu.click();
    await nav.getByRole('button', { name }).first().click();
  };
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const clean = async (selector: string) => {
    const { violations } = await new AxeBuilder({ page }).include(selector).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  };

  await go('Legacy');
  await page.getByRole('tab', { name: /^Spend imprints/ }).click();
  const panel = page.getByRole('region', { name: 'What you carry forward' });
  // A disciple finds you again on their own (no choosing since 2026-12-07): the panel says who waits.
  await expect(panel.getByText('Waiting this life')).toBeVisible();
  expect(await fits()).toBeLessThanOrEqual(0);
  await clean('[aria-label="What you carry forward"]');
  await panel.screenshot({ path: `test-results/carry-panel-${test.info().project.name}.png` });

  await go('Cave Abode');
  const waiting = page.getByRole('region', { name: 'A disciple remembers' });
  await waiting.getByRole('button', { name: 'Visit Mei Ran' }).click();
  // Her letter, in whichever words the time since she left gives it (carryVisits.ts): left at the
  // save's first second, it is long enough that a successor holds it under her name.
  await expect(waiting.getByText(/A letter from Mei Ran|Mei Ran is gone from here\. A successor holds a letter/)).toBeVisible();
  expect(await fits()).toBeLessThanOrEqual(0);
  await clean('[aria-label="A disciple remembers"]');
  await waiting.screenshot({ path: `test-results/carry-visit-${test.info().project.name}.png` });
});
