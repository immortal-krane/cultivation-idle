import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readStory } from './story';

// Spirit roots as a player inspects them: odds and elements at birth, and on the Character page the
// grade talent kept apart from the pace, with the next step of each Harmony deed.

const KEY = 'ascendant-dao:local:0';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test('root inspection at birth shows the odds, the elements and the pace', async ({ page }, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
  await expect(page.locator('.story-stage')).toBeVisible();
  await readStory(page);
  await page.getByRole('button', { name: /^Continue with/ }).click();
  const gift = page.locator('[data-tour="root"]');
  await page.getByRole('navigation', { name: 'Steps' }).getByRole('button', { name: /gift/i }).click();
  await expect(gift.getByText(/cultivation pace · \d+ in 100 rolls/)).toBeVisible();
  await expect(gift.getByText('purity', { exact: true }).first()).toBeVisible();
  await gift.screenshot({ path: info.outputPath('birth.png') });
  const { violations } = await new AxeBuilder({ page }).include('[data-tour="root"]').withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('root inspection on the Character page names the next step of Five Lamps', async ({ page }, info) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.root = { grade: 'pseudo', elements: ['metal', 'wood', 'water', 'fire', 'earth'].map((element) => ({ element, purity: 55 })) };
  save.player.learnedManuals = save.player.learnedManuals.filter((m: string) => m !== 'fiveElementsPrimordialSutra' && m !== 'threeTalentScripture');
  for (const id of ['metal', 'wood', 'water', 'fire', 'earth']) save.daos[id] = { ...save.daos[id], level: id === 'earth' ? 0 : 2 };
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) {
    await away.getByRole('button', { name: 'Close' }).click();
    await expect(away).toBeHidden();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Character' }).first().click();
  const panel = page.locator('section.panel', { has: page.getByRole('heading', { name: 'Pseudo Root' }) });
  await expect(panel.getByText('5 elements. 23 in 100 rolls give this grade.')).toBeVisible();
  await expect(panel.getByText(/Raise the Dao of Earth \(0 of 2\)/)).toBeVisible();
  await expect(panel.getByText('Three Talents')).toBeVisible();
  await panel.getByText(/5 roots: every stage takes/).click();
  await expect(panel.getByText(/Grade talent ×0\.53/)).toBeVisible();
  await panel.screenshot({ path: info.outputPath('character.png') });
  const { violations } = await new AxeBuilder({ page }).include('section.panel').withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('root inspection in the wiki gives each grade its chance and its real pace', async ({ page }) => {
  await page.goto('/wiki/getting-started/');
  const table = page.getByRole('table', { name: 'The spirit roots, rarest first' });
  const row = table.getByRole('row', { name: /Pseudo Root/ });
  await expect(row).toContainText('23 in 100 rolls');
  await expect(row).toContainText('×0.52');
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('root inspection lets a found named root be woken, after saying what it costs', async ({ page }, info) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.root = { grade: 'earth', elements: ['fire', 'earth'].map((element) => ({ element, purity: 60 })) };
  save.player.realm = Math.max(3, save.player.realm);
  save.legacy.rootsFound = ['magma'];
  save.rootLife = { named: null, heat: 0, heatAt: 0, releaseAt: 0, sutraStages: 0, phases: 0, temperSec: 0, fireStage: false, waterStage: false, twinSide: null, twinSec: 0, lean: null, leanUntil: 0, seedWorld: null, seedAt: 0, voidQi: 0, emberHeat: 0, emberAt: -1, emberBand: false, salamander: false, marrowRegion: null, marrowLevel: 0, marrowAt: 0, vine: {}, vineDay: -1, vineUsed: 0, ironBlows: 0, ironStore: 0, tideSec: 0, tideAt: 0, tidePhase: -1, steamWins: 0, mirrorWins: 0, springDay: -1, springUsed: 0, originEl: null, star: null, starAt: 0, starLit: false, threadUntil: 0, threadBroken: false, threadLit: false, yellowStacks: 0 };
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) {
    await away.getByRole('button', { name: 'Close' }).click();
    await expect(away).toBeHidden();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Character' }).first().click();
  const panel = page.locator('section.panel', { has: page.getByRole('heading', { name: 'Earth-Grade Root' }) });
  await expect(panel.getByText('Ready to wake.')).toBeVisible();
  await panel.getByRole('button', { name: 'Wake it' }).click();
  const ask = page.getByRole('dialog', { name: 'Wake it' });
  await expect(ask.getByText(/your one named root for this life/)).toBeVisible();
  const { violations: inDialog } = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(WCAG).analyze();
  expect(inDialog.map((v) => v.id)).toEqual([]);
  await ask.getByRole('button', { name: 'Wake it' }).click();
  await expect(panel.getByText(/Awake\. Each forging batch/)).toBeVisible();
  await expect(panel.getByText(/Heat 0 of 5, ready to let out\./)).toBeVisible();
  await panel.screenshot({ path: info.outputPath('named-root.png') });
  const { violations } = await new AxeBuilder({ page }).include('section.panel').withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('root inspection in the Codex lists the named roots, found and still to find', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.legacy.rootsFound = ['magma'];
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) {
    await away.getByRole('button', { name: 'Close' }).click();
    await expect(away).toBeHidden();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Codex' }).first().click();
  await page.getByRole('button', { name: /^📜 Techniques/ }).click();
  const fold = page.locator('details', { has: page.getByText('Spirit Roots') });
  await expect(fold.getByText('1 / 21 recorded')).toBeVisible();
  await fold.locator('summary').click();
  await expect(fold.getByText('🌋 Magma Root')).toBeVisible();
  await expect(fold.getByText(/stand through a storm at Core Formation or later with a field planted/)).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('details.panel').withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('root inspection shows a Pseudo Root the road to Chaos, and what tempering is raising', async ({ page }, info) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.root = { grade: 'pseudo', elements: ['metal', 'wood', 'water', 'fire', 'earth'].map((element, i) => ({ element, purity: i === 2 ? 52 : 75 })) };
  save.player.realm = Math.max(4, save.player.realm);
  if (!save.player.learnedManuals.includes('fiveElementsPrimordialSutra')) save.player.learnedManuals.push('fiveElementsPrimordialSutra');
  save.player.manual = 'fiveElementsPrimordialSutra';
  save.rootLife = { named: null, heat: 0, heatAt: 0, releaseAt: 0, sutraStages: 1, phases: 2, temperSec: 0, fireStage: false, waterStage: false, twinSide: null, twinSec: 0, lean: null, leanUntil: 0, seedWorld: null, seedAt: 0, voidQi: 0, emberHeat: 0, emberAt: -1, emberBand: false, salamander: false, marrowRegion: null, marrowLevel: 0, marrowAt: 0, vine: {}, vineDay: -1, vineUsed: 0, ironBlows: 0, ironStore: 0, tideSec: 0, tideAt: 0, tidePhase: -1, steamWins: 0, mirrorWins: 0, springDay: -1, springUsed: 0, originEl: null, star: null, starAt: 0, starLit: false, threadUntil: 0, threadBroken: false, threadLit: false, yellowStacks: 0 };
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) {
    await away.getByRole('button', { name: 'Close' }).click();
    await expect(away).toBeHidden();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Character' }).first().click();
  const panel = page.locator('section.panel', { has: page.getByRole('heading', { name: 'Pseudo Root' }) });
  const line = panel.locator('div', { hasText: /^🌌 Chaos Root:/ });
  await expect(line).toContainText(/Temper Water \(5\d of 70\)/);
  await expect(line).toContainText('settle 2 more stages circulating it');
  await expect(line).toContainText('hunt the five phases in order (2 of 5, next an Earth foe)');
  await expect(line).toContainText('Meditating under the Sutra tempers your Water now.');
  await panel.screenshot({ path: info.outputPath('chaos-road.png') });
  const { violations } = await new AxeBuilder({ page }).include('section.panel').withTags(WCAG).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
