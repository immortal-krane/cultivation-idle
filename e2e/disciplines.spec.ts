import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// Disciplines (docs/CHALLENGE-RUNS-PLAN.md): taken on the end-of-life screen, held on the Legacy page,
// and set down there with a question first.

function save(edit: (s: Record<string, any>) => void): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  edit(s);
  return JSON.stringify(s);
}

async function open(page: Page, json: string) {
  await page.addInitScript(
    ([k, v, sk]) => {
      localStorage.setItem(k, v);
      localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
    },
    ['ascendant-dao:local:0', json, 'ascendant-dao:settings:v1'] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
}

test('a discipline is taken at the wheel', async ({ page }) => {
  await open(
    page,
    save((s) => {
      s.legacy.discipline = null;
      s.legacy.ending = { life: s.legacy.lives + 1, name: s.player.name, realm: 3, stage: 0, cause: 'voluntary', imprints: 10, ageYears: 40, endedAt: 0, breakdown: [] };
    }),
  );
  await expect(page.getByRole('heading', { name: 'Disciplines' })).toBeVisible({ timeout: 30_000 });
  const noStar = page.getByRole('button', { name: /No Star/ });
  await expect(noStar).toHaveAttribute('aria-pressed', 'false');
  await noStar.click();
  await expect(noStar).toHaveAttribute('aria-pressed', 'true');
  await expect(noStar).toContainText('Reach Spirit Severing.');
});

test('a held discipline shows on the Legacy page and can be set down', async ({ page }) => {
  await open(
    page,
    save((s) => {
      s.legacy.discipline = 'bareHands';
      s.legacy.disciplinesKept = { noStar: 2 };
    }),
  );
  const menu = page.getByRole('button', { name: 'Open menu' });
  await expect(page.getByRole('navigation', { name: 'Sections' }).or(menu).first()).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Continue cultivating' }).click();
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Legacy' }).click();
  await expect(page.getByText('No Star, kept in life 2')).toBeVisible();
  await expect(page.getByText(/No weapon, robe or treasure may be worn/)).toBeVisible();
  await page.getByRole('button', { name: 'Set it down' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Set it down' }).click();
  await expect(page.getByText(/No weapon, robe or treasure may be worn/)).toHaveCount(0);
  await expect(page.getByText('No Star, kept in life 2')).toBeVisible();
});
