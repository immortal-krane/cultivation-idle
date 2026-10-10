import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Your sect's disciples as people (Roadmap stage 3): a request answered on the sect's page, and a
// disciple sent on an errand. The rules are unit tests (src/engine/sectLife.test.ts).

test('a disciple’s quarrel is settled on the sect’s page, and another is sent hunting', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  save.action = null;
  const day = Math.floor(save.time.worldSec / 240);
  const d = (uid: number, name: string, trait: string) => ({
    uid, name, gender: uid % 2 ? 'male' : 'female', grade: 'human', realm: 2, progress: 0, loyalty: 70, duty: 'cultivating', joinedAt: Date.now(),
    trait, story: [{ day: day - 2, text: 'Came up the mountain and asked to be taken in.', say: '' }], away: null, bond: null,
  });
  save.ownSect = {
    ...save.ownSect, founded: true, name: 'Cloud-Piercing Sect', alignment: 'righteous', specialty: 'sword', foundedAt: Date.now(),
    halls: { discipleHall: 2 }, disciples: [d(1, 'Han Li', 'brave'), d(2, 'Mei Zhu', 'proud')], nextDiscipleUid: 3, raid: null,
    request: { kind: 'quarrel', uid: 1, other: 2, itemId: null, qty: 0, topic: 1, expiresDay: day + 6 },
  };
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['ascendant-dao:local:0', JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: 'Play on this device' });
  if (await local.isVisible().catch(() => false)) await local.click();
  const nav = page.getByRole('navigation', { name: 'Sections' });
  await expect(nav).toBeVisible({ timeout: 30_000 });
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await nav.getByRole('button', { name: 'My Sect' }).first().click();

  const asks = page.getByRole('region', { name: 'Han Li asks' });
  await expect(asks).toContainText('Han Li and Mei Zhu have quarrelled over whose turn it was to stand the dawn watch');
  await asks.getByRole('button', { name: 'Settle it in the yard' }).click();
  await expect(page.getByRole('region', { name: 'Your answer' })).toContainText('settle it in the yard');

  await page.getByRole('tab', { name: /Disciples/ }).click();
  await expect(page.getByText('Rival of Mei Zhu')).toBeVisible();
  await page.getByRole('button', { name: /^Send \(4 days\)/ }).first().click();
  await expect(page.getByText(/^Hunting in .*back in 4 days/)).toBeVisible();
});
