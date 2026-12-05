import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readStory } from './story';

// The races found in the world (roadmap stage 63, batch 1): a first life sees them as one folded
// line with how each is found, and a Moon Hare splits a healing pill from the Storage Ring.

const KEY = 'ascendant-dao:local:0';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test('a first life sees the four races, and the found ones folded away with their hints', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
  await expect(page.locator('.story-stage')).toBeVisible();
  await readStory(page);
  await page.getByRole('button', { name: /^Continue with/ }).click();
  const races = page.locator('[data-tour="race"]');
  await expect(races.getByRole('button', { name: /Fox Spirit/ })).toBeVisible();
  await expect(races.getByRole('button', { name: /Ghost Cultivator/ })).toHaveCount(0);
  await races.getByText('12 more races not yet found').click();
  await expect(races.getByText(/crosses the Yellow Springs/)).toBeVisible();
  await expect(races.getByText(/hatches ten beasts/)).toBeVisible();
  await expect(races.getByText(/refines a Gu upward/)).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('[data-tour="race"]').withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

function moonHare(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.race = 'hare';
  save.codex.items.furn_jadeRabbit = 1;
  save.bank.minor_healing_pill = 4;
  return JSON.stringify(save);
}

async function enter(page: Page, save: string) {
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) {
    await away.getByRole('button', { name: 'Close' }).click();
    await expect(away).toBeHidden();
  }
}

async function openPage(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name }).first().click();
}

test('a Moon Hare splits a healing pill into three doses from the Storage Ring', async ({ page }) => {
  await enter(page, moonHare());
  await openPage(page, 'Storage Ring');
  await page.getByRole('button', { name: /Minor Healing Pill/ }).first().click();
  await page.getByRole('button', { name: 'Split into 3 doses' }).click();
  await expect(page.getByRole('button', { name: /Minor Healing Pill, one dose/ }).first()).toBeVisible();
  await openPage(page, 'Character');
  await expect(page.getByRole('region', { name: /Moon Hare Spirit: what it does now/ })).toBeVisible();
});

test('during a life the Character page lists the races open, and the rest with their hints', async ({ page }) => {
  const save = JSON.parse(moonHare());
  save.stats.beastsHatched = 0;
  await enter(page, JSON.stringify(save));
  await openPage(page, 'Character');
  const races = page.getByRole('region', { name: 'Races', exact: true });
  await expect(races.getByText(/\d+ of 16 open to you/)).toBeVisible();
  await expect(races.getByRole('listitem').filter({ hasText: 'Moon Hare Spirit' })).toContainText('this life');
  await expect(races.getByText(/hatches ten beasts/)).toBeHidden();
  await races.getByText(/more races? not yet found/).click();
  await expect(races.getByText(/hatches ten beasts/)).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('section[aria-label="Races"]').withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('a Gu Spirit sends a share of its swarm to fight, and pays for it in vitality', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.race = 'guspirit';
  await enter(page, JSON.stringify(save));
  await openPage(page, 'Character');
  const panel = page.getByRole('region', { name: /Gu Spirit: what it does now/ });
  await expect(panel.getByText(/0 of 3 shares/)).toBeVisible();
  await panel.getByRole('checkbox', { name: 'Fight beside me' }).check();
  await expect(panel.getByText(/1 of 3 shares of your swarm away: 10% less maximum vitality/)).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('section[aria-label^="Gu Spirit"]').withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('a Paper Spirit inscribes a talisman it holds, set to fire below a share of vitality', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.race = 'paper';
  save.bank.golden_shield_talisman = 2;
  await enter(page, JSON.stringify(save));
  await openPage(page, 'Character');
  const panel = page.getByRole('region', { name: /Paper Spirit: what it does now/ });
  await panel.getByLabel('Talisman').selectOption('golden_shield_talisman');
  await panel.getByRole('button', { name: 'Inscribe' }).click();
  await expect(panel.getByText(/Inscribed: Golden Shield Talisman, to fire below 35% vitality/)).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('section[aria-label^="Paper Spirit"]').withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});
