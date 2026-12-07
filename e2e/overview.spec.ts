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
  await page.getByRole('region', { name: 'Now', exact: true }).getByRole('button', { name: 'Go there' }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' }).locator('[aria-current="page"]')).toContainText('Cultivation');
});
