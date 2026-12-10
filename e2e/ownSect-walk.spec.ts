import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { leaveButton, where } from './walking';

// The sect you founded, as a place to walk (Roadmap stage 3). The layout and the people are unit
// tests (src/world3d/ownSect.test.ts); this checks that the page opens it and you come back.

/** The test save, made a sect master with two disciples, and `raid` on the road if given. */
function sectSave(raid: object | null = null) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  save.action = null;
  save.ownSect = {
    ...save.ownSect,
    founded: true,
    name: 'Cloud-Piercing Sect',
    alignment: 'righteous',
    specialty: 'sword',
    foundedAt: Date.now(),
    halls: { discipleHall: 2, alchemyHall: 1 },
    disciples: [
      { uid: 1, name: 'Han Li', gender: 'male', grade: 'human', realm: 2, progress: 0, loyalty: 80, duty: 'guarding', joinedAt: Date.now() },
      { uid: 2, name: 'Mei Zhu', gender: 'female', grade: 'human', realm: 2, progress: 0, loyalty: 80, duty: 'cultivating', joinedAt: Date.now() },
    ],
    nextDiscipleUid: 3,
    raidsWon: 0,
    raidsLost: 0,
    lastRaid: null,
    raid: raid ? { from: 'Azure Cloud Sword Sect', attack: 5000, party: 5, realm: save.player.realm, dueAt: save.time.worldSec + 200, endsAt: null, cut: [], ...raid } : null,
  };
  return save;
}

test.describe('walking your own sect', () => {
  test.describe.configure({ timeout: 120_000 });

  test('raiders on the road are met at the gate, and what is left of them meets the gate', async ({ page }) => {
    const save = sectSave({});
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['ascendant-dao:local:0', JSON.stringify(save)] as const);
    await page.goto('/');
    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();

    // The warning is there whatever page you are on, and takes you down to the gate.
    const warning = page.getByRole('region', { name: 'Raiders on the road' });
    await expect(warning).toBeVisible({ timeout: 30_000 });
    await expect(warning).toContainText('5 raiders from the Azure Cloud Sword Sect');
    await warning.getByRole('button', { name: 'Meet them at the gate' }).click();
    const scene = page.getByRole('dialog', { name: 'Cloud-Piercing Sect' });
    await expect(scene).toBeVisible({ timeout: 45_000 });
    const hud = scene.getByRole('region', { name: 'Raid at the gate' });
    await expect(hud).toContainText('Raiders of the Azure Cloud Sword Sect · 0 of 5 cut down');
    await expect(hud).toContainText('before they storm it');

    // One of them, brought up beside you with nothing left in them: a strike that lands cuts them down.
    await page.evaluate(() => {
      const w = window as unknown as {
        __walker: { mover: { x: number; z: number } };
        __hunt: { party: { foes: { x: number; z: number; hp: number; mode: string }[] } };
      };
      const f = w.__hunt.party.foes[0];
      f.hp = 1;
      f.x = w.__walker.mover.x;
      f.z = w.__walker.mover.z + 1.5;
    });
    await page.locator('.walk-stage').focus();
    for (let k = 0; k < 20; k++) {
      await page.keyboard.press('KeyJ');
      if (await hud.getByText('1 of 5 cut down').isVisible()) break;
      await page.waitForTimeout(700);
    }
    await expect(hud).toContainText('1 of 5 cut down');

    // Leaving is asked once; the second time, the gate meets the rest.
    // On a phone Leave waits in the menu beside the corner map (leaveButton, walking.ts).
    await (await leaveButton(page)).click();
    await expect(hud).toContainText('Leave again to go');
    await (await leaveButton(page)).click();
    await expect(scene).toHaveCount(0);
    await expect(warning).toHaveCount(0);
    await expect(page.getByText(/cut down 1 of 5\. The rest break through/)).toBeVisible();
  });

  test('opens from its page, bears its name, and its main hall is a room with your disciples in it', async ({ page }) => {
    const save = sectSave();
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['ascendant-dao:local:0', JSON.stringify(save)] as const);
    await page.goto('/');
    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();
    const nav = page.getByRole('navigation', { name: 'Sections' });
    await expect(nav).toBeVisible({ timeout: 30_000 });
    const menu = page.getByRole('button', { name: 'Open menu' });
    if (await menu.isVisible()) await menu.click();
    await nav.getByRole('button', { name: 'My Sect' }).first().click();

    await page.getByRole('button', { name: /Walk your sect/ }).click();
    const scene = page.getByRole('dialog', { name: 'Cloud-Piercing Sect' });
    await expect(scene).toBeVisible({ timeout: 45_000 });
    // Shown: the loading scroll has lifted, and the doors answer (walking.ts, walk).
    await expect.poll(() => where(page), { timeout: 90_000 }).not.toBeNull();
    await expect(scene.locator('.walk-region')).toHaveText('Your sect');
    // Its disciples are there, at their duties.
    const people = await page.evaluate(() => (window as unknown as { __people: { npcs: { name: string }[] } }).__people.npcs.map((n) => n.name));
    expect(people).toEqual(expect.arrayContaining(['Han Li', 'Mei Zhu']));

    // Up to the main hall's door, and through it: the hall, your disciples in it, and from there the sect's page.
    await page.evaluate(() => {
      const w = (window as unknown as { __walker: { site: { doors: { x: number; z: number; home?: boolean }[] }; mover: object; ground: { height: (x: number, z: number) => number } } }).__walker;
      const d = w.site.doors.find((x) => x.home)!;
      w.mover = { ...w.mover, x: d.x, z: d.z, y: w.ground.height(d.x, d.z), vx: 0, vz: 0 };
    });
    await expect(page.getByRole('button', { name: /Enter the Cloud-Piercing Sect/ })).toBeVisible();
    await page.locator('.walk-stage').focus();
    await page.keyboard.press('KeyF');
    const hall = page.getByRole('dialog', { name: 'Cloud-Piercing Sect, the Main Hall' });
    await expect(hall).toBeVisible();
    // The first disciple at the dais, the other in the hall's places.
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __residents?: () => { key: string }[] }).__residents?.().map((r) => r.key) ?? []))
      .toEqual(expect.arrayContaining(['keeper', 'folk:sectmember:2']));
    await hall.getByRole('button', { name: 'Your sect’s page' }).click();
    await expect(scene).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Walk your sect/ })).toBeVisible();
  });
});
