import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';

// The story reader (the story rework, 2026-12-07): title, then the painting in its gold frame, then
// the words; Next on the right never answers; the answers stand below the words, inert for a moment,
// and no key meant for Next picks one; Later is always there.

const KEY = 'ascendant-dao:local:0';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** The fixture save with the burned village's farmer waiting: a decision on screen. */
function save(): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  s.story.seen = s.story.seen.filter((id: string) => id !== 'burnedVillage_4');
  s.story.queue = ['burnedVillage_4'];
  s.story.aside = false;
  delete s.story.choices.burnedVillage_4;
  return JSON.stringify(s);
}

async function enter(page: Page) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save()] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  return page.getByRole('dialog', { name: 'The farmer' });
}

test('a decision is read on its painting, and only a deliberate press answers it', async ({ page }) => {
  const scene = await enter(page);
  await expect(scene).toBeVisible({ timeout: 30_000 });
  // Title, then the framed painting, then the words.
  const order = await scene.evaluate((el) => ['.story-title', '.story-figure', '.story-text'].map((s) => el.querySelector(s)!.getBoundingClientRect().top));
  expect(order[0]).toBeLessThan(order[1]);
  // Side by side on a wide screen, stacked on a phone: the words never sit above the painting.
  expect(order[2]).toBeGreaterThanOrEqual(order[1] - 1);
  const later = scene.getByRole('button', { name: 'Later' });
  await expect(later).toBeVisible();
  // Next sits right of Later.
  const next = scene.getByRole('button', { name: 'Next' });
  const nb = (await next.boundingBox())!;
  expect(nb.x).toBeGreaterThan((await later.boundingBox())!.x);
  // Enter held down on Next reads the scene through, and never picks an answer.
  await next.focus();
  for (let i = 0; i < 12 && (await next.isVisible().catch(() => false)); i++) await page.keyboard.press('Enter');
  const answers = scene.locator('[data-choices]');
  await expect(answers).toBeVisible();
  await page.keyboard.press('Enter');
  await page.keyboard.press('1');
  await page.keyboard.press('Escape');
  await expect(scene.locator('.story-result')).toHaveCount(0);
  // The answers take the focus as a group, not any one answer; each is a proper target.
  await expect(answers).toBeFocused();
  await expect(scene.locator('[data-choices]:not([data-arming])')).toBeVisible();
  for (const b of await scene.locator('.story-option').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(later).toBeVisible();
  expect((await new AxeBuilder({ page }).include('.story-stage').withTags(WCAG).analyze()).violations).toEqual([]);
  // A deliberate press, once armed, answers.
  await scene.locator('.story-option').first().click();
  await expect(scene.locator('.story-result')).toBeVisible();
});

test('Later puts the decision aside, and it waits to be opened', async ({ page }) => {
  const scene = await enter(page);
  await expect(scene).toBeVisible({ timeout: 30_000 });
  await scene.getByRole('button', { name: 'Later' }).click();
  await expect(scene).toHaveCount(0);
  await page.getByRole('button', { name: /decision waits/i }).click();
  await expect(page.getByRole('dialog', { name: 'The farmer' })).toBeVisible();
});
