import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// Duels you can watch (roadmap stage 43, release 3): a Martial Stage duel plays back from its own
// record, Fast by default, with the duel's rules said beside it.

const KEY = 'ascendant-dao:local:0';
const SETTINGS = 'ascendant-dao:settings:v1';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function toTheStele(page: Page, playback?: string) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  if (playback) await page.addInitScript(([k, p]) => localStorage.setItem(k, JSON.stringify({ duelPlayback: p })), [SETTINGS, playback] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 3; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /^Martial Stage/ }).first().click();
  await page.getByRole('tab', { name: 'The Stele' }).click();
}

async function challengeFirst(page: Page) {
  await page.getByRole('button', { name: 'Challenge', exact: true }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Step onto the field' }).click();
}

test.describe('a duel you can watch', () => {
  test('says the rules and offers Watch, Fast and Instant, Fast chosen', async ({ page }) => {
    await toTheStele(page);
    // The rules fold beside the stakes (quieter panels, roadmap stage 34), one click away.
    await page.locator('summary', { hasText: 'How a duel works' }).first().click();
    await expect(page.getByText(/plain blows only, with no arts, no qi and no healing/).first()).toBeVisible();
    const choice = page.getByRole('group', { name: 'How duels play out' }).first();
    await expect(choice.getByRole('button', { name: 'Fast' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('plays the bout, then says the result', async ({ page }) => {
    await toTheStele(page);
    await challengeFirst(page);
    const duel = page.getByRole('dialog', { name: /^The duel with/ });
    await expect(duel).toBeVisible();
    await expect(duel.getByRole('progressbar', { name: 'Your vitality' })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include('[role=dialog]').withTags(WCAG).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`), 'the duel, playing').toEqual([]);
    await duel.getByRole('button', { name: 'Skip to the end' }).click();
    await expect(duel.getByText(/^(You win\.|.+ wins\.)$/)).toBeVisible();
    await duel.getByRole('button', { name: 'Leave the sand' }).click();
    await expect(page.getByText(/You end it on|They end it on/).first()).toBeVisible();
  });

  test('Instant gives the result at once, with nothing to watch', async ({ page }) => {
    await toTheStele(page, 'instant');
    await challengeFirst(page);
    await expect(page.getByText(/You end it on|They end it on/).first()).toBeVisible();
    await expect(page.getByRole('dialog', { name: /^The duel with/ })).toHaveCount(0);
  });
});
