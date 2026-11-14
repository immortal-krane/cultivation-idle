import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { WCAG } from './walking';

// Master & Disciples: closeness with your own disciples (docs/SPEC.md, M11 §3). A player asked for
// disciples who fight beside you, bring you things, and have a story you learn as you grow close.
// The rules are the engine's (src/engine/m11.test.ts); these check that the card reaches them.

const KEY = 'ascendant-dao:local:0';

function withDisciples(): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.player.realm = Math.max(save.player.realm, 6);
  for (const list of [save.tutorial.announced, save.tutorial.seen]) if (!list.includes('lineage')) list.push('lineage');
  const base = { grade: 'earth', progress: 0.3, taughtCount: 4, takenAt: 0, choice: null, timeDate: null };
  save.lineage.disciples = [
    { ...base, uid: 901, name: 'Lin Shuang', gender: 'female', realm: 2, background: 'riverChild', closeness: 12, read: 0 },
    { ...base, uid: 902, name: 'Qian Mo', gender: 'male', realm: 4, background: 'runawayHeir', closeness: 100, read: 3 },
  ];
  save.lineage.atSide = null;
  return JSON.stringify(save);
}

async function openLineage(page: Page) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, withDisciples()] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 6; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    const b = d.getByRole('button', { name: /^(Continue|Close|Got it|Understood)$/ }).first();
    if (await b.isVisible().catch(() => false)) await b.click();
    else await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /Master & Disciples/ }).first().click();
}

test.describe('closeness with your disciples', () => {
  test('shows how close each one is, and an afternoon together brings them closer', async ({ page }) => {
    await openLineage(page);
    const bar = page.getByRole('progressbar', { name: 'Closeness with Lin Shuang' });
    await expect(bar).toBeVisible();
    const before = Number(await bar.getAttribute('aria-valuenow'));
    await page.getByRole('button', { name: 'Spend the afternoon together' }).first().click();
    await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow'))).toBeGreaterThan(before);
    // Once a day.
    await expect(page.getByRole('button', { name: 'Spend the afternoon together' }).first()).toBeDisabled();
  });

  test('a trusted disciple can be brought into your fights', async ({ page }) => {
    await openLineage(page);
    await page.getByRole('button', { name: 'Bring to your fights' }).click();
    await expect(page.getByRole('button', { name: /At your side/ })).toHaveAttribute('aria-pressed', 'true');
  });

  test('the last chapter of their story asks you to choose, and passes the audit', async ({ page }) => {
    await openLineage(page);
    await page.getByRole('button', { name: 'Qian Mo has something to tell you' }).click();
    const story = page.getByRole('dialog', { name: /Qian Mo: The merchant’s heir/ });
    await expect(story).toContainText('Chapter 4 of 4');
    expect((await new AxeBuilder({ page }).include('.modal').withTags(WCAG).analyze()).violations).toEqual([]);
    await story.getByRole('button', { name: 'Send the steward away' }).click();
    await expect(story).toContainText('laughed for the first time');
    await story.getByRole('button', { name: 'Continue' }).click();
    await expect(story).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Qian Mo has something to tell you' })).toHaveCount(0);
  });
});
