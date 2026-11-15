import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// Nothing in the console, on any page, at any detail level.
//
// A React key warning, a failed image, an "undefined is not a function" swallowed by an error
// boundary — none of these fail a test that is looking at something else, and all of them are real.
// Walking every page and reading the console is the cheapest broad check this project has, and it
// is the one nothing else does: the a11y walk reads the accessibility tree, the detail walk counts
// characters, and neither would notice the game logging a stack trace on every render.

const KEY = 'ascendant-dao:local:0';
const SETTINGS = 'ascendant-dao:settings:v1';

function save(): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  return JSON.stringify(s);
}

/** Console noise the game does not control and cannot fix. */
const IGNORE = [
  /Download the React DevTools/i,
  /\[vite\]/i,
  /Failed to load resource/i, // a missing art file is caught by its own check, not by this
  /favicon/i,
  // react-three-fiber's own clock (its 9.x makes a THREE.Clock), and the headless browser's graphics
  // driver noting a stall: the galaxy page (roadmap stage 42) draws in 3D as soon as it opens.
  /THREE\.Clock: This module has been deprecated/,
  /GL Driver Message/,
];

async function sections(page: Page): Promise<string[]> {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if ((await page.locator('.app.nav-open').count()) === 0 && (await menu.isVisible())) await menu.click();
  const labels = await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item').allInnerTexts();
  return labels.map((t) => t.split(/\r?\n/)[0].trim()).filter(Boolean);
}

test.describe('the console stays quiet', () => {
  test('walking every page at every detail level logs nothing', async ({ page }) => {
    const noise: string[] = [];
    const longNumbers: string[] = [];
    let where = 'startup';
    page.on('console', (msg) => {
      if (msg.type() !== 'error' && msg.type() !== 'warning') return;
      const text = msg.text();
      if (IGNORE.some((re) => re.test(text))) return;
      noise.push(`${where}: [${msg.type()}] ${text.slice(0, 200)}`);
    });
    page.on('pageerror', (err) => noise.push(`${where}: [uncaught] ${err.message.slice(0, 200)}`));

    await page.addInitScript(
      ([k, v, sk]) => {
        localStorage.setItem(k, v);
        localStorage.setItem(sk, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false }));
      },
      [KEY, save(), SETTINGS] as const,
    );
    await page.goto('/');

    // Prove the pipe is live before trusting its silence. A listener attached to the wrong page,
    // or filtered into uselessness, reports a clean walk through a burning building.
    await page.evaluate(() => console.error('canary: the console listener works'));
    await page.waitForTimeout(50);
    expect(noise.some((n) => n.includes('canary')), 'the console listener heard nothing at all').toBe(true);
    noise.length = 0;

    const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
    if (await local.isVisible().catch(() => false)) await local.click();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    const away = page.getByRole('dialog');
    if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();

    for (const label of await sections(page)) {
      where = label;
      const menu = page.getByRole('button', { name: 'Open menu' });
      if ((await page.locator('.app.nav-open').count()) === 0 && (await menu.isVisible())) await menu.click();
      await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: label, exact: false }).first().click();

      for (const level of [3, 2, 1] as const) {
        where = `${label} at detail ${level}`;
        await page.evaluate((l) => {
          document.documentElement.dataset.detail = l === 1 ? 'simple' : l === 2 ? 'standard' : 'full';
        }, level);
        await page.waitForTimeout(80);
      }
      // And with every fold on the page opened, which is where content nobody ever renders lives.
      where = `${label}, folds open`;
      await page.locator('#main details').evaluateAll((els) => els.forEach((el) => ((el as HTMLDetailsElement).open = true)));
      await page.waitForTimeout(120);
      // And no number on it runs on into a string of decimals ("You lose 222413.01864 vitality",
      // "0.6000000000000001 / 3", the owner's screenshots): every figure is rounded before it is shown.
      const text = await page.locator('#main').innerText();
      for (const m of text.match(/\d+\.\d{4,}/g) ?? []) {
        const i = text.indexOf(m);
        longNumbers.push(`${label}: ${text.slice(Math.max(0, i - 40), i + m.length).replace(/\s+/g, ' ')}`);
      }
    }

    expect([...new Set(noise)], 'the console said something while walking the game').toEqual([]);
    expect([...new Set(longNumbers)], 'a number on a page was shown unrounded').toEqual([]);
  });
});
