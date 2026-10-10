import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// The sect you founded, as a place to walk (Roadmap stage 3). The layout and the people are unit
// tests (src/world3d/ownSect.test.ts); this checks that the page opens it and you come back.

test.describe('walking your own sect', () => {
  test.describe.configure({ timeout: 120_000 });

  test('opens from its page, bears its name, and its main hall leads back', async ({ page }) => {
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

    await page.getByRole('button', { name: /Walk your sect/ }).click();
    const scene = page.getByRole('dialog', { name: 'Cloud-Piercing Sect' });
    await expect(scene).toBeVisible({ timeout: 45_000 });
    await expect(scene.locator('.walk-region')).toHaveText('Your sect');
    // Its disciples are there, at their duties.
    const people = await page.evaluate(() => (window as unknown as { __people: { npcs: { name: string }[] } }).__people.npcs.map((n) => n.name));
    expect(people).toEqual(expect.arrayContaining(['Han Li', 'Mei Zhu']));

    // Up to the main hall's door, and through it: back to the sect's page.
    await page.evaluate(() => {
      const w = (window as unknown as { __walker: { site: { doors: { x: number; z: number; home?: boolean }[] }; mover: object; ground: { height: (x: number, z: number) => number } } }).__walker;
      const d = w.site.doors.find((x) => x.home)!;
      w.mover = { ...w.mover, x: d.x, z: d.z, y: w.ground.height(d.x, d.z), vx: 0, vz: 0 };
    });
    await expect(page.getByRole('button', { name: /Enter the Cloud-Piercing Sect/ })).toBeVisible();
    await page.locator('.walk-stage').focus();
    await page.keyboard.press('KeyF');
    await expect(scene).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Walk your sect/ })).toBeVisible();
  });
});
