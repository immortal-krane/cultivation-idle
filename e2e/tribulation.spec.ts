import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The heavenly tribulation, as the full-screen scene it now is (src/ui/TribulationScene.tsx).
//
// A tribulation only happens after a breakthrough roll succeeds, so no test could rely on reaching
// one by playing. The scene is a replay of a report the engine has already decided, though, so the
// test hands it a report directly, through the game object the test build exposes: one with every
// kind of event in it - a talisman, a pill, a companion, a heart demon - and one that ends in defeat.

const KEY = 'ascendant-dao:local:0';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const bolt = (index: number, damage: number, hpAfter: number, extra: { talisman?: boolean; healed?: number } = {}) => ({
  index,
  damage,
  talisman: extra.talisman ?? false,
  healed: extra.healed ?? 0,
  hpAfter,
});

const VICTORY = {
  realmName: 'Core Formation',
  maxHp: 2000,
  startHp: 2000,
  bolts: [bolt(0, 300, 1700, { talisman: true }), bolt(1, 420, 1480, { healed: 200 }), bolt(2, 500, 980), bolt(3, 560, 420), bolt(4, 380, 40)],
  totalBolts: 5,
  survivedLightning: true,
  heartDemon: { resolve: 64, demon: 51, passed: true },
  success: true,
  companion: { name: 'Yun Qingxuan', absorbPct: 0.2 },
};

const DEFEAT = {
  ...VICTORY,
  bolts: [bolt(0, 900, 1100), bolt(1, 1200, 0)],
  survivedLightning: false,
  heartDemon: null,
  success: false,
  companion: null,
};

async function open(page: Page) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  // Clear anything the load put up (a summary of time away), so the storm is the only dialog.
  for (let i = 0; i < 3; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
}

async function storm(page: Page, report: object) {
  await page.evaluate((r) => {
    const g = (window as unknown as { game: { tribulationReport: unknown; emit(): void } }).game;
    g.tribulationReport = r;
    g.emit();
  }, report);
  return page.getByRole('dialog', { name: `Tribulation of ${VICTORY.realmName}` });
}

async function audit(page: Page, context: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`), `${context} has accessibility violations`).toEqual([]);
}

test.describe('the tribulation', () => {
  test('fills the screen and plays the storm bolt by bolt, to a verdict', async ({ page }) => {
    await open(page);
    const scene = await storm(page, VICTORY);
    await expect(scene).toBeVisible();

    // The whole screen, not a box in it.
    const box = (await scene.boundingBox())!;
    const view = page.viewportSize()!;
    expect(box.width).toBeGreaterThanOrEqual(view.width - 1);
    expect(box.height).toBeGreaterThanOrEqual(view.height - 1);

    const status = scene.getByRole('status');
    await expect(status).toContainText('Dark clouds gather');
    // Every line the storm announces, kept as it is said. The storm plays on in real time while
    // the audit below runs, and on a loaded machine the audit outlasted the pill's line: checking
    // what was said, rather than what is showing at that instant, is the thing that matters.
    await page.evaluate(() => {
      const el = document.querySelector('.trib-status')!;
      const said: string[] = [el.textContent ?? ''];
      (window as unknown as { __said: string[] }).__said = said;
      new MutationObserver(() => said.push(el.textContent ?? '')).observe(el, { childList: true, characterData: true, subtree: true });
    });
    const said = () => page.evaluate(() => (window as unknown as { __said: string[] }).__said.join(' | '));
    await expect(scene.getByText('5 bolts are coming')).toBeVisible();
    // The first bolt, with the talisman that took part of it, said in words.
    await expect(status).toContainText('Bolt 1', { timeout: 5_000 });
    await expect(status).toContainText('talisman');
    await expect(scene.getByText('Bolt 1 of 5')).toBeVisible();
    await audit(page, 'the tribulation, mid-storm');
    // The companion is named, standing in the storm.
    await expect(scene.getByText(/Yun Qingxuan stands in the storm beside you/)).toBeVisible();
    // Then the pill.
    await expect.poll(said, { timeout: 5_000 }).toContain('a pill restores 200');
    // Then the heart demon, and the verdict.
    await expect.poll(said, { timeout: 10_000 }).toContain('heart demon');
    await expect(scene.getByText('Your resolve 64')).toBeVisible();
    await expect(status).toContainText('You have endured the judgement of heaven', { timeout: 10_000 });
    await expect(scene.getByRole('button', { name: 'Continue' })).toBeFocused();
    await audit(page, 'the tribulation, endured');

    await scene.getByRole('button', { name: 'Continue' }).click();
    await expect(scene).toBeHidden();
  });

  test('Skip, or Escape, goes straight to the verdict; a second Escape leaves', async ({ page }) => {
    await open(page);
    const scene = await storm(page, VICTORY);
    await expect(scene.getByRole('button', { name: 'Skip' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(scene.getByRole('status')).toContainText('You have endured');
    await page.keyboard.press('Escape');
    await expect(scene).toBeHidden();
  });

  test('a defeat says so, and passes the audit in its own colours', async ({ page }) => {
    await open(page);
    const scene = await storm(page, DEFEAT);
    await scene.getByRole('button', { name: 'Skip' }).click();
    await expect(scene.getByRole('status')).toContainText('The heavens have rejected you');
    await expect(scene.locator('.trib-figure.fallen')).toHaveCount(1);
    await audit(page, 'the tribulation, failed');
  });

  test('with reduced motion there is no flash and no drawn lightning, and the words still tell it', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const scene = await storm(page, VICTORY);
    await expect(scene.getByRole('status')).toContainText('Bolt 2', { timeout: 6_000 });
    await expect(scene.locator('.trib-flash')).toHaveCount(0);
    await expect(scene.locator('.trib-bolt')).toHaveCount(0);
    await expect(scene).toHaveClass(/still/);
  });
});
