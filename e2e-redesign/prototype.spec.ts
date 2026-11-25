import { mkdirSync } from 'node:fs';
import { test, type Page } from '@playwright/test';
import { readStory } from '../e2e/story';

// PROTOTYPE pictures: the two Cultivation variants (prototypes/cultivation-seat) and the page as built,
// on the same saves at the same sizes. Nothing is saved; the prototype never writes.

const OUT = 'screenshots/prototype';
mkdirSync(OUT, { recursive: true });
const SIZES = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } } as const;

async function at(page: Page, variant: string, save: string) {
  await page.goto(`/prototypes/cultivation-seat/?variant=${variant}&save=${save}&clean&story=off`);
  await page.waitForSelector('.bodymap', { state: 'attached', timeout: 60_000 });
  await page.waitForTimeout(1200);
  // Anything the opening put over the page (a reveal, the day's first window).
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog').first();
    if (!(await d.isVisible().catch(() => false))) break;
    const b = d.getByRole('button', { name: /^(Understood|Continue|Continue cultivating|Go on|Got it|Close|Not now|Step outside|Skip the tour)$/ }).first();
    if (await b.isVisible().catch(() => false)) await b.click();
    else await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }
  const intro = page.getByRole('button', { name: 'Got it' });
  if (await intro.isVisible().catch(() => false)) await intro.click();
}
const shoot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}.png`, animations: 'disabled' });

for (const device of ['desktop', 'phone'] as const) {
  for (const variant of ['A', 'B', 'current']) {
    test(`prototype ${variant}, ${device}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: SIZES[device], hasTouch: device === 'phone' });
      const page = await ctx.newPage();
      // A cultivator some way in, at the moment the breakthrough opens: the one gold moment.
      await at(page, variant, 'established');
      await shoot(page, `${variant}-${device}-established`);
      // A new cultivator: first sight, then meditating, then the first Guide Qi and what it did.
      await at(page, variant, 'fresh');
      await shoot(page, `${variant}-${device}-fresh-0`);
      await page.getByRole('button', { name: 'Enter meditation' }).first().click();
      // The first meditation opens the story's first chapter over everything (StoryWindow): read past it.
      await page.waitForTimeout(1500);
      await readStory(page);
      for (let i = 0; i < 8; i++) {
        const more = page.getByRole('button', { name: /^(Continue|Read it all)$/ }).first();
        if (!(await more.isVisible().catch(() => false))) break;
        await more.click();
        await page.waitForTimeout(900);
      }
      for (let i = 0; i < 30 && !(await page.locator('.guide-button:visible').first().isVisible().catch(() => false)); i++) {
        await page.evaluate(() => (window as any).__game.simulate(60, 0.5));
        await page.waitForTimeout(200);
      }
      await page.waitForTimeout(400);
      // A reveal opens as the route does (2 doors open): read, as a player would, before the press.
      for (let i = 0; i < 3; i++) {
        const ok = page.getByRole('button', { name: /^(Understood|Go to .+)$/ }).first();
        if (!(await ok.isVisible().catch(() => false))) break;
        await page.getByRole('button', { name: 'Understood' }).first().click().catch(() => page.keyboard.press('Escape'));
        await page.waitForTimeout(500);
      }
      await shoot(page, `${variant}-${device}-fresh-1-meditating`);
      const guide = page.locator('.guide-button:visible').first();
      if (await guide.isVisible().catch(() => false)) {
        // The game takes the press itself (pointer-down); the pulsing figure never holds still for a click.
        await guide.dispatchEvent('pointerdown', { pointerType: 'mouse' });
        await page.waitForTimeout(300);
        await shoot(page, `${variant}-${device}-fresh-2-pressed`);
      }
      await ctx.close();
    });
  }
}
