import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// The Cultivator Overview (roadmap stage 37): where you stand, read from the systems it describes,
// every line leading to the page where it is done.

const KEY = 'ascendant-dao:local:0';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test('the overview says where you stand, and each line leads to its page', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = { type: 'meditate' };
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
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Overview' }).click();

  await expect(page.getByRole('heading', { name: 'Now', exact: true })).toBeVisible();
  await expect(page.getByText('🧘 Meditating').first()).toBeVisible();
  // The goal is said by the top bar on every page; the Overview's Next only holds tracked goals and
  // the story's next lead, so with neither it is not drawn (2026-11-25).
  await expect(page.locator('[data-tour="goal"]').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Waiting for you' })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`), 'the overview').toEqual([]);

  // What you are doing leads to where it is done: meditation, to the Cultivation page.
  // The press names where it goes (the UI review, 2026-12-09), not a bare "Go there".
  await page.getByRole('region', { name: 'Now', exact: true }).getByRole('button', { name: 'Qi Cultivation' }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' }).locator('[aria-current="page"]')).toContainText('Cultivation');
});

test('a waiting decision is ranked first and its press names the page it opens', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  // Idle, with a challenge on the stele and today's tasks done: the challenge, which is lost by default, comes first.
  save.action = null;
  save.stele.pending = { rivalId: Object.keys(save.rivals)[0], stake: 'stones', atDay: 0 };
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeAttached({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Overview' }).click();

  // Idle, the verb to start again is on the line that says so.
  await expect(page.getByRole('region', { name: 'Now', exact: true }).getByRole('button', { name: 'Enter meditation' })).toBeVisible();
  const waiting = page.getByRole('region', { name: 'Waiting for you' });
  const first = waiting.locator('li.overview-row').first();
  await expect(first).toContainText('A challenge or a bout waits on the Martial Stage');
  // No row says only "Open" or "Go": each names its destination, and it is reached before any advice.
  await expect(page.getByRole('button', { name: /^(Open|Go|Go there)$/ })).toHaveCount(0);
  const press = first.getByRole('button', { name: 'Martial Stage' });
  const advice = page.getByRole('heading', { name: 'Worth doing now' });
  // On a phone the page is one column: the decision must come before the advice, above the fold.
  if (page.viewportSize()!.width < 760 && (await advice.isVisible())) expect((await press.boundingBox())!.y).toBeLessThan((await advice.boundingBox())!.y);
  if (page.viewportSize()!.width < 760) expect((await press.boundingBox())!.y + 40).toBeLessThan(page.viewportSize()!.height);
  await press.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('navigation', { name: 'Sections' }).locator('[aria-current="page"]')).toContainText('Martial Stage');
});
