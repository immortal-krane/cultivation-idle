import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// World events in Combat (roadmap stage 38): a section of the Combat page, with a look before you
// enter a secret realm, the world boss's tiers and spoils, and an invasion's whole line.

const KEY = 'ascendant-dao:local:0';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test('world events sit in Combat, and say what waits before you go in', async ({ page }) => {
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
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /^Combat/ }).first().click();

  const combat = page.getByRole('tablist', { name: 'Combat' });
  await expect(combat.getByRole('tab')).toHaveCount(4);
  await combat.getByRole('tab', { name: /World Events/ }).click();
  await expect(page.getByRole('tablist', { name: 'World events' })).toBeVisible();

  await page.getByRole('tab', { name: /Secret Realms/ }).click();
  await page.getByText('Before you enter').first().click();
  await expect(page.getByText(/^Guardian, floor \d+$/).first()).toBeVisible();
  await expect(page.getByText('Supplies').first()).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`), 'a secret realm, looked into').toEqual([]);

  await page.getByRole('tab', { name: /World Boss/ }).click();
  await expect(page.getByText('Its power against you')).toBeVisible();
  await expect(page.getByText(/^Gold, \d+% of its vitality$/)).toBeVisible();
});
