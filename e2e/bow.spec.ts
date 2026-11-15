import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { readStory } from './story';

// The new paths (roadmap stage 41): the bow and the puppeteer offered to a new life, what their arts
// spend shown in a fight, and the puppeteer's puppets beside it.

const KEY = 'ascendant-dao:local:0';

async function enter(page: Page, edit: (save: Record<string, any>) => void) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  edit(save);
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
}

async function go(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item', { hasText: name }).first().click();
}

test('a new life is offered the bow', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
  await expect(page.getByRole('navigation', { name: 'Steps' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 12; i++) {
    if (await page.locator('.story-stage').isVisible().catch(() => false)) await readStory(page);
    const picker = page.getByRole('button', { name: /^Continue with/ });
    if (await picker.isVisible().catch(() => false)) await picker.click();
    const skip = page.getByRole('button', { name: 'Skip the tour' });
    if (await skip.isVisible().catch(() => false)) {
      await skip.click();
      break;
    }
    await page.waitForTimeout(300);
  }
  await page.getByRole('navigation', { name: 'Steps' }).getByRole('button', { name: /Your path/ }).click();
  const bow = page.locator('[data-tour="path"] button.card', { hasText: 'Gong Cultivation' });
  await expect(bow).toBeVisible();
  await expect(page.locator('[data-tour="path"] button.card', { hasText: 'Kuilei Cultivation' })).toBeVisible();
  await bow.click();
  await expect(bow).toHaveAttribute('aria-pressed', 'true');
});

test('an archer sees the quiver in a fight, and makes arrows at the forge', async ({ page }) => {
  await enter(page, (save) => {
    save.player.activePath = 'gong';
    save.equipment.weapon = 'bamboo_shortbow';
    save.bank.bamboo_arrow = 37;
    save.action = null;
  });
  await go(page, 'Combat');
  await page.locator('.foe-card').first().getByRole('button', { name: 'Fight' }).click();
  await expect(page.getByText(/🏹 37 arrows · next Bamboo Arrow/)).toBeVisible();
  await go(page, 'Artifact Forging');
  await page.getByRole('searchbox').first().fill('Bamboo Arrow');
  await expect(page.locator('[data-focus="recipe:fletch_bamboo_arrow"]')).toBeVisible();
});

test('a puppeteer fights beside its puppets, and its arts spend spare parts', async ({ page }) => {
  await enter(page, (save) => {
    save.player.activePath = 'kuilei';
    save.equipment.weapon = 'hemp_puppet_threads';
    save.puppets.combat = 'puppet_bronzeGuardian';
    save.bank.wooden_parts = 25;
    save.action = null;
  });
  await go(page, 'Combat');
  await page.locator('.foe-card').first().getByRole('button', { name: 'Fight' }).click();
  await expect(page.getByText(/⚙️ 25 spare parts · next Wooden Spare Part/)).toBeVisible();
  await go(page, 'Puppetry');
  await expect(page.locator('.card.active strong', { hasText: '🗿 Bronze Guardian Puppet' })).toBeVisible();
  await expect(page.getByText('Kuilei path level 25')).toBeVisible();
});
