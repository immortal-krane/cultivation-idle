import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// What a page costs while it is only left open (2026-12-21). An idle game is open for hours: a list
// nobody has opened must not be written out ten times a second, and the seated figure keeps its own
// steady beat instead of the screen's.

const KEY = 'ascendant-dao:local:0';

async function enter(page: Page, edit: (save: Record<string, any>) => void) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  edit(save);
  await page.addInitScript(([k, v]) => {
    const s = JSON.parse(v);
    s.lastUpdate = Date.now();
    localStorage.setItem(k, JSON.stringify(s));
  }, [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('nav[aria-label="Sections"]')).toBeAttached({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
}

async function go(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name, exact: false }).first().click();
  await expect(page.locator('main h1').first()).toBeVisible();
}

test('a beast’s food list fills when it is opened, and feeds what you choose', async ({ page }) => {
  await enter(page, (s) => {
    s.abode.rooms = { ...s.abode.rooms, beastPen: 1 };
    s.beasts.owned = [{ uid: 900, species: 'cloudFox', xp: 0, bound: 0, purity: 20 }];
    s.bank = { ...s.bank, beast_feed: 40 };
  });
  await go(page, 'Beast Taming');
  const food = page.getByRole('combobox', { name: /^Food for/ });
  await expect(food).toHaveCount(1);
  await expect(food.locator('option')).toHaveCount(1);
  await food.focus();
  expect(await food.locator('option').count()).toBeGreaterThan(1);
  await food.selectOption('beast_feed');
  await food.blur();
  // Shut again, it still says what was chosen, and nothing else is kept drawn.
  await expect(food).toHaveValue('beast_feed');
  await expect(food.locator('option')).toHaveCount(2);
  await page.getByRole('button', { name: /^Feed/ }).first().click();
  await expect.poll(() => page.evaluate(() => (window as any).__game.state.beasts.owned[0].xp)).toBeGreaterThan(0);
});

test('a shut fold of cultivation pills holds no rows, and an open one holds them all', async ({ page }) => {
  await enter(page, (s) => {
    s.bank = { ...s.bank, qi_gathering_pill: 9 };
  });
  await go(page, 'Qi Cultivation');
  const fold = page.locator('details.venue', { hasText: 'Cultivation Pills' });
  await expect(fold).toHaveCount(1);
  await expect(fold.locator('.item-row')).toHaveCount(0);
  await fold.locator('summary').click();
  await expect(fold.getByRole('button', { name: 'Consume' }).first()).toBeVisible();
});

test('the travelling qi moves smoothly without redrawing the figure at the screen’s speed', async ({ page }) => {
  await enter(page, (s) => {
    s.action = { type: 'meditate' };
  });
  await go(page, 'Qi Cultivation');
  const pulse = page.locator('.bodymap > circle.qi-pulse:not(.partner)');
  await pulse.scrollIntoViewIfNeeded();
  const seen = await pulse.evaluate(async (el) => {
    const places = new Set<string>();
    const start = performance.now();
    let frames = 0;
    await new Promise<void>((done) => {
      const look = () => {
        frames++;
        places.add(`${el.getAttribute('cx')},${el.getAttribute('cy')}`);
        if (performance.now() - start < 2000) requestAnimationFrame(look);
        else done();
      };
      requestAnimationFrame(look);
    });
    const endless = el.ownerSVGElement!.getAnimations({ subtree: true }).filter((a) => a.effect?.getTiming().iterations === Infinity);
    return { places: places.size, frames, endless: endless.length, running: endless.filter((a) => a.playState === 'running').length };
  });
  // It moves between the game's ten updates a second, on a beat of 30 with those ten beside it.
  expect(seen.places).toBeLessThanOrEqual(90);
  if (seen.frames > 100) expect(seen.places).toBeGreaterThan(35);
  expect(seen.endless).toBeGreaterThan(0);
  expect(seen.running, 'an animation still redraws the figure on every frame of the screen').toBe(0);
});
