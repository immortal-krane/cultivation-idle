import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { MONSTERS } from '../src/data/combat';
import { UNLOCKS } from '../src/data/unlocks';

// The Imprint rework's first patch (2026-12-06): the controls the new perks put on the pages.
// The Hunter's List on a beast's drops, Child of Heaven's Heaven's Favour on the Opportunities page,
// and Tested Again keeping a fate aside on a reborn cultivator's birth screen.

const KEY = 'ascendant-dao:local:0';

function save(edit: (s: Record<string, any>) => void): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  // Every beast up to the save's realm has fallen to this cultivator, so its drops can be named.
  for (const m of Object.values(MONSTERS)) if (m.realm <= s.player.realm) s.stats[`kill_${m.id}`] = 3;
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
  // A section's button may carry a count beside its name ("Combat 1").
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: new RegExp(`^${section}( |$)`) }).first().click();
}

test('The Hunter’s List marks a drop of a beast you have beaten, and clears it', async ({ page }) => {
  await open(page, save((s) => (s.legacy.perks = { ...s.legacy.perks, huntersList: 1 })));
  await goTo(page, 'Combat');
  const card = page.locator('.foe-card').filter({ has: page.getByRole('button', { name: 'Fight' }) }).first();
  await card.getByText('Details: figures, comparison, drops').click();
  await card.getByRole('button', { name: '🎯 Mark' }).first().click();
  await expect(card.getByText('🎯 marked, sure within 6 kills')).toBeVisible();
  // One mark at a time across every card.
  await expect(page.getByText(/🎯 marked/)).toHaveCount(1);
  await card.getByRole('button', { name: 'Clear' }).click();
  await expect(page.getByText(/🎯 marked/)).toHaveCount(0);
});

test('Heaven’s Favour calls one of three encounters, once in a realm', async ({ page }) => {
  await open(
    page,
    save((s) => {
      s.legacy.perks = { ...s.legacy.perks, childOfHeaven: 1 };
      s.opportunities.inbox = [];
    }),
  );
  await goTo(page, 'Opportunities');
  const panel = page.locator('details').filter({ hasText: 'Heaven’s Favour' });
  await panel.getByText('Heaven’s Favour').click();
  const offers = panel.getByRole('button');
  await expect(offers).toHaveCount(3);
  const title = (await offers.first().innerText()).replace(/^\S+\s/, '').trim();
  await offers.first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Spend the favour' }).click();
  await expect(page.getByRole('heading', { name: new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) })).toBeVisible();
  // Spent in this realm: the panel is gone.
  await expect(page.locator('details').filter({ hasText: 'Heaven’s Favour' })).toHaveCount(0);
});

test('Tested Again lets a reborn cultivator keep a fate aside while testing', async ({ page }) => {
  await open(
    page,
    save((s) => {
      s.created = false;
      s.legacy.lives = 1;
      s.legacy.perks = { ...s.legacy.perks, rootRerolls: 1 };
    }),
  );
  await page.getByRole('navigation', { name: 'Steps' }).getByRole('button', { name: /Heaven’s gift/ }).click();
  await page.getByRole('button', { name: 'Keep this fate' }).click();
  await page.getByRole('button', { name: 'Test again' }).click();
  await expect(page.getByText(/^Kept: /)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Begin with the kept fate' })).toBeVisible();
});
