import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// A fight you can see (CombatPage's BattlePanel): numbers rising off whoever was hit, the foe
// lunging and flinching, and a foe that falls dissolving into ink before the next comes out of it.

const KEY = 'ascendant-dao:local:0';
const SETTINGS = 'ascendant-dao:settings:v1';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** A save at Spirit Severing, which kills a foothills rabbit in a blow or two: plenty of kills. */
async function fightIn(page: Page, foe: string, opts: { effects?: boolean; weak?: boolean } = {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  save.map = { ...save.map, regionId: 'azureFoothills', travellingTo: null };
  if (opts.weak) {
    // Weak enough that the foe lives long enough to strike back.
    save.player.realm = 1;
    save.player.stage = 2;
  }
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  if (opts.effects === false) {
    await page.addInitScript(([k]) => {
      const raw = localStorage.getItem(k);
      const s = raw ? JSON.parse(raw) : {};
      localStorage.setItem(k, JSON.stringify({ ...s, visualEffects: false }));
    }, [SETTINGS] as const);
  }
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 3; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /^Combat/ }).first().click();
  await page.locator('.card').filter({ hasText: foe }).first().getByRole('button', { name: 'Fight' }).click();
  await expect(page.locator('.battle-foe')).toBeVisible();
}

test.describe('a fight you can see', () => {
  test('every blow rises off whoever was hit, on both sides', async ({ page }) => {
    await fightIn(page, 'Moonshadow Wolf King', { weak: true });
    // Your blows (or misses) on the foe, and the foe's on you.
    await expect(page.locator('.foe-stage .float').first()).toBeAttached({ timeout: 8_000 });
    await expect(page.locator('.self-stage .float').first()).toBeAttached({ timeout: 15_000 });
    // They are decoration over numbers the bars already give: hidden from a screen reader.
    await expect(page.locator('.floats').first()).toHaveAttribute('aria-hidden', 'true');
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`), 'the fight, mid-blow').toEqual([]);
  });

  test('every blow is big enough to see: the foe drawn large, and a stroke across it', async ({ page }) => {
    // A foe the weak cultivator lands blows on without killing it outright: against the wolf king
    // it missed, or lost, often enough that a third of runs saw no stroke at all (a miss has none,
    // and neither does a killing blow, whose foe is already gone). Since the roots rework's deeper
    // foundation, the weak cultivator kills a 30-vitality rabbit in one blow every time, so the
    // serpent (120) is the foe it lands on without killing.
    await fightIn(page, 'Green Scale Serpent', { weak: true });
    // At 96px, a flinch of a few pixels was easy to miss; the foe is drawn at 150 (190 for a boss).
    // Its laid-out size, not its box on screen: mid-arrival it is still scaled down, coming out of the
    // ink. Polled, because a foe dies every few seconds and a reading taken as one is swapped for
    // the next reads 0.
    await expect
      .poll(() => page.locator('.foe-stage .monster-portrait').first().evaluate((e) => (e as HTMLElement).offsetWidth), {
        message: 'the foe is drawn too small to see a blow land',
      })
      .toBeGreaterThanOrEqual(150);
    await expect(page.locator('.foe-slash').first()).toBeAttached({ timeout: 8_000 });
    await expect(page.locator('.foe-slash').first()).toHaveAttribute('aria-hidden', 'true');
  });

  // Runs in both projects, the desktop and the phone.
  test('the numbers stay inside the fight', async ({ page }) => {
    // Larger numbers, spread so two landing together do not overlap, could be thrown out of the
    // panel: one of yours landed on the page heading, and on a phone the foe's flew off the left
    // edge. Every number's box, every frame for six seconds, against the panel's.
    await fightIn(page, 'Moonshadow Wolf King', { weak: true });
    await page.locator('.battle-foe').scrollIntoViewIfNeeded();
    const { seen, outside } = await page.evaluate(async () => {
      const panel = document.querySelector('.battle-foe')!.closest('.panel')!;
      let seen = 0;
      const outside: string[] = [];
      const end = Date.now() + 6_000;
      while (Date.now() < end) {
        const p = panel.getBoundingClientRect();
        for (const f of document.querySelectorAll('.float')) {
          const r = f.getBoundingClientRect();
          seen++;
          if (r.top < p.top - 1 || r.left < p.left - 1 || r.right > p.right + 1) {
            outside.push(`${(f as HTMLElement).innerText.replace(/\s+/g, ' ')} (${Math.round(r.left - p.left)}, ${Math.round(r.top - p.top)})`);
          }
        }
        await new Promise((r) => requestAnimationFrame(r));
      }
      return { seen, outside: [...new Set(outside)].slice(0, 5) };
    });
    expect(seen, 'no numbers were seen, so this proves nothing').toBeGreaterThan(20);
    expect(outside, 'numbers that left the battle panel').toEqual([]);
  });

  test('a foe that falls dissolves, and the next comes out of the ink', async ({ page }) => {
    // A foe that lasts a few blows. The save's strong cultivator casts as a foe appears, so a rabbit could
    // die in the moment it arrived and never be drawn, and this failed about one time in ten.
    await fightIn(page, 'Green Scale Serpent', { weak: true });
    await page.locator('.foe-stage.defeated').waitFor({ state: 'attached', timeout: 30_000 });
    await page.locator('.foe-stage.arrive').waitFor({ state: 'attached', timeout: 8_000 });
  });

  test('the numbers go when they have risen, rather than piling up', async ({ page }) => {
    await fightIn(page, 'Spirit Rabbit');
    await expect(page.locator('.float').first()).toBeAttached({ timeout: 8_000 });
    // A rabbit dies every second or so; after a few seconds of that, only the last second's blows
    // are on screen, never the whole fight's.
    await page.waitForTimeout(4_000);
    expect(await page.locator('.float').count()).toBeLessThanOrEqual(10);
  });

  test('with effects switched off, the fight is numbers in bars and nothing moves', async ({ page }) => {
    await fightIn(page, 'Spirit Rabbit', { effects: false });
    await page.waitForTimeout(3_000);
    await expect(page.locator('.float')).toHaveCount(0);
    await expect(page.locator('.foe-stage.defeated, .foe-stage.arrive, .foe-lunge, .foe-hit, .foe-slash')).toHaveCount(0);
  });
});
