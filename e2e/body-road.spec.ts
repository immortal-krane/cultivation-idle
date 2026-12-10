import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// The Body Road (roadmap stage 49, release 1): its tab on the Physique page, the trial card, and the
// trial of endurance played in a dialog. Axe audits only what is on screen, so each is opened first.

const KEY = 'ascendant-dao:local:0';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function enter(page: Page) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.realm = 4;
  save.player.stage = 0;
  save.spiritStones = 5_000_000;
  save.bank = { ...save.bank, leviathan_spine: 1, greater_vitality_pill: 6, bone_forging_bath: 2 };
  // Sinew Tempering reached, and the three stages of Bone Forging tempered: its trial waits.
  save.bodyRoad = {
    realm: 3, stage: 3, progress: 0, bath: true, absorbed: false, injurySec: 0, injuryFullSec: 0, stance: 'mountain', bloodline: null,
    keep: {}, trialPill: 'greater_vitality_pill', trialPills: 2, trial: null, last: null, attempts: 0,
  };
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
  // Physique is the Body road now: the Cultivation entry, then the Body tab of the road switcher.
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Qi Cultivation', exact: true }).click();
  await page.getByRole('navigation', { name: 'Cultivation roads' }).getByRole('button', { name: /^Body/ }).click();
  await page.getByRole('tab', { name: 'Body Road' }).click();
}

async function audit(page: Page, context: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`), context).toEqual([]);
}

test('the Body Road tab shows the road, the trial and its forecast, the stances', async ({ page }) => {
  await enter(page);
  await expect(page.getByRole('heading', { name: 'The Body Road' })).toBeVisible();
  await expect(page.getByText('Trial into Bone Forging: The Anvil')).toBeVisible();
  await expect(page.getByText('Mountain suits this trial.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Stances' })).toBeVisible();
  await audit(page, 'the Body Road tab');
});

test('the trial is played in a dialog, waits when stepped away from, and can be left to run', async ({ page }) => {
  await enter(page);
  await page.getByRole('button', { name: 'Face the trial' }).click();
  const dialog = page.getByRole('dialog', { name: 'The Anvil' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/Impact \d of 6/)).toBeVisible();

  // Escape steps away; the trial waits under way, its clock stopped, until you return.
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByText('A trial is under way.')).toBeVisible();
  await page.getByRole('button', { name: 'Return to it' }).click();
  await expect(dialog).toBeVisible();
  await audit(page, 'the trial, played');

  // Left to the automatic guard, it ends at once and says how it went. (On a slow machine the impacts
  // may have run out on their own first, which ends it the same way.)
  const result = page.getByRole('dialog', { name: /Bone Forging reached|The Anvil: broken/ });
  if (!(await result.isVisible().catch(() => false))) await dialog.getByRole('button', { name: 'Let it run' }).click();
  await expect(result).toBeVisible();
  await audit(page, 'the trial’s result');
});

test('the Bloodlines tab and the inheritances read and pass axe', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.realm = 9;
  save.player.stage = 0;
  save.bodyRoad = {
    realm: 8, stage: 0, progress: 0, bath: false, absorbed: false, injurySec: 0, injuryFullSec: 0, stance: 'mountain', bloodline: 'ironShellTortoise', awakened: false,
    keep: {}, trialPill: null, trialPills: 0, trial: null, last: null, attempts: 0,
  };
  save.legacy.bodyRoad = { highest: 8, won: [], inheritances: ['hundredHammer', 'ironLung'], practised: ['hundredHammer'], mastery: { mountain: 420 }, bloodline: null, bornTrait: null };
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
  // Physique is the Body road now: the Cultivation entry, then the Body tab of the road switcher.
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Qi Cultivation', exact: true }).click();
  await page.getByRole('navigation', { name: 'Cultivation roads' }).getByRole('button', { name: /^Body/ }).click();
  await page.getByRole('tab', { name: 'Body Road' }).click();
  await expect(page.getByRole('heading', { name: 'Inheritances' })).toBeVisible();
  await expect(page.getByText('1 of 2 practised')).toBeVisible();
  await audit(page, 'the Body Road at Golden Body, with inheritances');
  await page.getByRole('tab', { name: 'Bloodlines' }).click();
  await expect(page.getByRole('button', { name: 'Awaken the Iron-Shell Tortoise' })).toBeVisible();
  await audit(page, 'the Bloodlines tab');
});

// The UI review (2026-12-09): Your body says where the body is trained, and its press opens the Body Road.
test('Your body leads with the Body Road and a press that opens it', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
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
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /^Body/ }).first().click();
  await expect(page.getByRole('tab', { name: 'Your body' })).toHaveAttribute('aria-selected', 'true');
  const pointer = page.getByRole('region', { name: 'Training your body' });
  await expect(pointer).toContainText('Body Road:');
  // It comes before the body's own panel, in the first view.
  expect((await pointer.boundingBox())!.y).toBeLessThan((await page.getByRole('heading', { name: 'Your Body' }).boundingBox())!.y);
  await pointer.getByRole('button', { name: 'Open Body Road' }).click();
  await expect(page.getByRole('tab', { name: 'Body Road' })).toHaveAttribute('aria-selected', 'true');
});
