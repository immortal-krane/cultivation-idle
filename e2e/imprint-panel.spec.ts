import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';
import { xpForLevel } from '../src/engine/xp';

// The Imprint rework's second pass (2026-12-07): the Legacy page's "Your imprints at work" panel,
// where engraved nodes ask their choices. Borrowed Dawn's first hour, Heart of the Furnace's bank kept, and the
// Ageless final retreat once old age is at the door.

const KEY = 'ascendant-dao:local:0';

function save(edit: (s: Record<string, any>) => void): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  edit(s);
  delete s.sum;
  return JSON.stringify(s);
}

async function open(page: Page, raw: string) {
  await page.addInitScript(
    ([k, v, sk]) => {
      localStorage.setItem(k, v);
      localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
    },
    [KEY, raw, 'ascendant-dao:settings:v1'] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
}

async function goTo(page: Page, section: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  await expect(page.getByRole('navigation', { name: 'Sections' }).or(menu).first()).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: new RegExp(`^${section}( |$)`) }).first().click();
}

test('Your imprints at work: choose the first hour away, and keep the Overflowing Dantian bank', async ({ page }) => {
  await open(page, save((s) => (s.legacy.perks = { ...s.legacy.perks, borrowedDawn: 1, heartOfFurnace: 1 })));
  await goTo(page, 'Legacy');
  await page.getByRole('tab', { name: /^Spend imprints/ }).click();
  const panel = page.getByRole('region', { name: 'Your imprints at work' });
  await expect(panel).toBeVisible();
  await panel.getByLabel('First hour away').selectOption('stability');
  await expect(panel.getByLabel('First hour away')).toHaveValue('stability');
  const keep = panel.getByRole('checkbox', { name: /Keep the Overflowing Dantian bank/ });
  await expect(keep).not.toBeChecked();
  await keep.check();
  await expect(keep).toBeChecked();
});

test('Ageless offers a final retreat as old age comes, and buys its years once', async ({ page }) => {
  await open(
    page,
    save((s) => {
      s.legacy.perks = { ...s.legacy.perks, ageless: 1 };
      s.legacy.carry = { life: { imp: { retreatAt: s.player.ageYears } }, picks: {}, active: {} };
      s.spiritStones = 1e12;
    }),
  );
  await goTo(page, 'Legacy');
  await page.getByRole('tab', { name: /^Spend imprints/ }).click();
  const panel = page.getByRole('region', { name: 'Your imprints at work' });
  await expect(panel.getByText(/Old age is at the door/)).toBeVisible();
  await panel.getByRole('button', { name: 'Go into retreat' }).click();
  await expect(panel.getByText(/Old age is at the door/)).toHaveCount(0);
});

test('Muscle Memory says on the skill page how much faster it learns, and until what level', async ({ page }) => {
  await open(
    page,
    save((s) => {
      s.legacy.perks = { ...s.legacy.perks, skillRetention: 2 };
      s.legacy.remembered = { ...s.legacy.remembered, skills: { ...s.legacy.remembered?.skills, alchemy: xpForLevel(80) } };
    }),
  );
  await goTo(page, 'Alchemy');
  await expect(page.getByRole('region', { name: 'Your level' }).getByText('Muscle Memory: 5× XP until Alchemy 80, where a past life stopped.')).toBeVisible();
});
