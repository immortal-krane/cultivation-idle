import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// The Soul page leads with the practice (the UI review, 2026-12-09): the soul's stage, its meter and the
// press that nurtures it in the first view on a phone; mending surfaced once the soul stands at its
// ceiling; the eighteen realms a fold that names where you stand.

const KEY = 'ascendant-dao:local:0';

async function soulPage(page: Page, soul: Record<string, unknown>) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  Object.assign(save.soul, soul);
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeAttached({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Soul Cultivation' }).click();
}

test('the practice and its press come first, and the realms are a fold', async ({ page }) => {
  await soulPage(page, { rank: 4, stage: 1, force: 40 });
  const nurture = page.getByRole('button', { name: 'Nurture the soul' });
  await expect(nurture).toBeVisible();
  // In the first view without scrolling, on a phone too.
  expect((await nurture.boundingBox())!.y + 40).toBeLessThan(page.viewportSize()!.height);
  // The realms are folded, their summary naming the realm you stand in; opened, the list is there.
  const realms = page.locator('details').filter({ has: page.locator('summary', { hasText: 'The 18 realms' }) });
  await expect(realms).not.toHaveAttribute('open');
  await expect(realms.locator('summary')).toContainText(/You stand in .+, realm 4/);
  await realms.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(realms).toHaveAttribute('open');
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
});

test('low Clarity offers the steadying pill away from a trial too', async ({ page }) => {
  await soulPage(page, { rank: 4, stage: 1, force: 40, clarity: 20 });
  await expect(page.getByRole('button', { name: /Steady the soul/ })).toBeVisible();
  await expect(page.getByText(/A pill restores 25 at once/)).toBeVisible();
});

test('at its ceiling, mending comes right after the practice', async ({ page }) => {
  // The fixture's soul is radiant: it goes no higher than realm 11 unmended.
  await soulPage(page, { rank: 11, stage: 1, force: 40 });
  const mend = page.getByRole('heading', { name: 'Mending the soul' });
  const sea = page.getByText('The Sea of Consciousness').first();
  await expect(mend).toBeVisible();
  expect((await mend.boundingBox())!.y).toBeLessThan((await sea.boundingBox())!.y);
});

test('below its ceiling, mending waits beside the manual', async ({ page }) => {
  await soulPage(page, { rank: 4, stage: 1, force: 40 });
  const mend = page.getByRole('heading', { name: 'Mending the soul' });
  const manual = page.getByRole('heading', { name: 'Soul Manual' });
  await expect(mend).toBeAttached();
  expect((await mend.boundingBox())!.y).toBeGreaterThanOrEqual((await manual.boundingBox())!.y - 1);
});

test('a complete soul names its current realm and retires training controls', async ({ page }) => {
  await soulPage(page, { rank: 18, stage: 3, force: 900000, clarity: 100 });
  await expect(page.locator('#soul-sea')).toContainText('True Self');
  await expect(page.getByRole('button', { name: 'Nurture the soul' })).toHaveCount(0);
  await expect(page.getByText(/soul force a second as you sit/)).toHaveCount(0);
});
