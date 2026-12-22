import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// The UI audit of 2026-12-21: headings that go down a level at a time, fields an iPhone does not zoom
// in on, lines of text that are tall enough to press, the chosen tab whole in view, and the search
// staying beside the name when a story is put aside.

const KEY = 'ascendant-dao:local:0';

async function enter(page: Page, edit: (save: Record<string, any>) => void = () => {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  edit(save);
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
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

test('headings go down one level at a time, page by page', async ({ page }) => {
  await enter(page);
  for (const name of ['Cave Abode', 'Combat', 'Techniques', 'Settings', 'Character']) {
    await go(page, name);
    const { violations } = await new AxeBuilder({ page }).include('main').withRules(['heading-order', 'empty-heading']).analyze();
    expect(violations.flatMap((v) => v.nodes.map((n) => n.html)), name).toEqual([]);
  }
});

test('on a phone a field is lettered at 16px or more, and a line of text you can press is tall enough', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'a finger, not a mouse');
  await enter(page);
  await go(page, 'Techniques');
  const small = await page.locator('main').evaluate((main) =>
    [...main.querySelectorAll('input:not([type="checkbox"], [type="radio"], [type="range"]), select, textarea')]
      .filter((e) => e.getBoundingClientRect().height > 0 && parseFloat(getComputedStyle(e).fontSize) < 16)
      .map((e) => e.outerHTML.slice(0, 80)));
  expect(small).toEqual([]);
  expect(await page.locator('main select').count()).toBeGreaterThan(0);
  expect((await page.locator('.topbar .name-link').boundingBox())!.height).toBeGreaterThanOrEqual(24);
});

test('on a phone the tab you press comes whole into view', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'the strip scrolls only on a phone');
  await enter(page);
  await go(page, 'Settings');
  const strip = page.locator('main .tabs').first();
  // Pressed as a finger presses it, where it is: Playwright's own click would scroll it into view first.
  await strip.getByRole('tab', { name: 'Saves' }).evaluate((tab: HTMLElement) => tab.click());
  await expect(strip.getByRole('tab', { name: 'Saves' })).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => strip.evaluate((el) => {
    const at = el.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
    const seen = el.getBoundingClientRect();
    return at.left >= seen.left && at.right <= seen.right;
  })).toBe(true);
});

test('on a phone the search stays beside the name with a story put aside', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'the phone’s top bar');
  await enter(page, (save) => { save.story = { ...save.story, aside: true, queue: ['p0'] }; });
  await go(page, 'Cave Abode');
  const bar = page.locator('.topbar');
  await expect(bar.getByRole('button', { name: /The story waits/ })).toBeVisible();
  const name = (await bar.locator('.who').boundingBox())!;
  const search = (await bar.getByRole('button', { name: /Quick search/ }).boundingBox())!;
  expect(Math.abs(name.y + name.height / 2 - (search.y + search.height / 2))).toBeLessThan(12);
});
