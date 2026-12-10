import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { REGIONS } from '../src/data/combat';
import { CODEX_ITEMS } from '../src/engine/systems/codex';
import { readStory } from './story';

// Every page says what it means (roadmap stage 39, release 1): a Codex search reaches every match,
// its links open the exact place, the Guide opens the section asked for, and Settings come in groups
// that say what stays on this device.

const KEY = 'ascendant-dao:local:0';

async function enter(page: Page, edit: (save: Record<string, any>) => void = () => {}) {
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
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name, exact: false }).first().click();
}

test('a codex search reaches every match, and Hunt it opens that beast', async ({ page }) => {
  const beast = REGIONS[0].monsters[0];
  await enter(page, (save) => {
    for (const i of CODEX_ITEMS) save.codex.items[i.id] = 1;
    save.stats[`kill_${beast}`] = 3;
    save.tutorial.announced = [...new Set([...(save.tutorial.announced ?? []), 'codex', 'combat'])];
  });
  await go(page, 'Codex');
  await page.getByLabel(/Search the codex.s items/).fill('pill');
  const found = page.getByText(/\d+ found · showing 60/);
  await expect(found).toBeVisible();
  const total = Number((await found.textContent())!.match(/(\d+) found/)![1]);
  const cards = page.locator('[data-focus^="item:"]');
  await expect(cards).toHaveCount(60);
  // Show more until every match is on the page.
  while (await page.getByRole('button', { name: /^Show \d+ more/ }).isVisible()) {
    await page.getByRole('button', { name: /^Show \d+ more/ }).click();
  }
  await expect(cards).toHaveCount(total);
  await expect(page.getByText(`${total} found`, { exact: true })).toBeVisible();

  await page.getByRole('button', { name: /Bestiary/ }).click();
  const region = page.locator('details', { hasText: REGIONS[0].name }).first();
  await region.locator('summary').click();
  await region.getByRole('button', { name: 'Hunt it' }).first().click();
  await expect(page.locator(`[data-focus="beast:${beast}"]`)).toBeInViewport();
});

test('the Guide button opens the right part of the Guide from each page', async ({ page }) => {
  await enter(page);
  for (const name of ['Qi Cultivation', 'Codex']) {
    await go(page, name);
    await page.getByRole('button', { name: 'Guide to this page' }).click();
    // The heading the button promised has focus, on the tab that holds it.
    const heading = page.locator('.guide-body :focus');
    await expect(heading).toBeVisible();
    await expect(heading).toBeInViewport();
  }
});

test('Settings come in groups that say where each setting is kept', async ({ page }) => {
  await enter(page);
  await go(page, 'Settings');
  const tabs = page.getByRole('tablist', { name: 'Settings groups' });
  for (const t of ['Appearance', 'Sound and motion', 'Guidance', 'Saves', 'Account']) await expect(tabs.getByRole('tab', { name: t })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Look' })).toBeVisible();
  await expect(page.getByText('This device').first()).toBeVisible();

  await tabs.getByRole('tab', { name: 'Guidance' }).click();
  await expect(page.getByText('This cultivator')).toBeVisible();

  await tabs.getByRole('tab', { name: 'Saves' }).click();
  await expect(page.getByLabel('Paste a save')).toBeVisible();
  await expect(page.getByText('Full Chronicle')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Every entry' })).toBeHidden();

  // The group last open is where Settings opens next time.
  await go(page, 'Codex');
  await go(page, 'Settings');
  await expect(tabs.getByRole('tab', { name: 'Saves' })).toHaveAttribute('aria-selected', 'true');
});

// Release 2: Character at a glance, the Legacy planner and the Imprint Tree's routes.

test('Character says who you are and how you are, at a glance', async ({ page }) => {
  await enter(page, (save) => {
    save.buffs = [{ id: 'test_injury', name: 'Cracked Rib', kind: 'injury', modifiers: [{ key: 'attackPct', value: -10 }], remainingSec: 1e7 }];
  });
  await go(page, 'Character');
  await page.getByRole('tab', { name: 'You' }).click();
  const glance = page.getByRole('region', { name: 'At a glance' });
  await expect(glance.getByText('Your condition now')).toBeVisible();
  await expect(glance.getByText(/In good years|Late in life|Lifespan exhausted|Ageless/)).toBeVisible();
  await expect(glance.getByText('Cracked Rib')).toBeVisible();
  await page.getByRole('tab', { name: 'Strength' }).click();
  for (const group of ['Offence', 'Defence', 'Recovery']) await expect(page.getByText(group, { exact: true })).toBeVisible();
  await expect(page.getByText('Vitality regained')).toBeVisible();
});

test('the Imprint Tree plans the way to a far node, and buys nothing', async ({ page }) => {
  await enter(page, (save) => {
    save.legacy.perks = {};
  });
  await go(page, 'Legacy');
  await page.getByRole('tab', { name: /^Spend imprints/ }).click();
  const before = await page.locator('.imprint-node.owned, .imprint-node.mastered').count();
  // A keystone on the outer ring needs a way there.
  await page.locator('.imprint-node.keystone').first().dispatchEvent('click');
  // A sheet over the tree, or the inspector beside it when the page has the room (ImprintTree.tsx, roomy).
  const sheet = page.locator('[role="dialog"], aside.imprint-inspector').first();
  await expect(sheet.getByText(/The way here/)).toBeVisible();
  await sheet.getByRole('button', { name: 'Show the way on the tree' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Planned:' })).toBeVisible();
  expect(await page.locator('.imprint-node.planned').count()).toBeGreaterThan(1);
  expect(await page.locator('.imprint-node.owned, .imprint-node.mastered').count()).toBe(before);
  await page.getByRole('button', { name: 'Clear the plan' }).first().click();
  await expect(page.locator('.imprint-node.planned')).toHaveCount(0);
});

// Release 3: character creation in four steps, the whole draft kept through a reload (review F49).

async function toCreation(page: Page) {
  await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
  await expect(page.getByRole('navigation', { name: 'Steps' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 12; i++) {
    if (await page.locator('.story-stage').isVisible().catch(() => false)) await readStory(page);
    // The detail question is the last thing before the four steps (there is no creation tour now).
    const picker = page.getByRole('button', { name: /^Continue with/ });
    if (await picker.isVisible().catch(() => false)) {
      await picker.click();
      break;
    }
    await page.waitForTimeout(300);
  }
}

test('character creation keeps every choice through a reload, and the last look shows them all', async ({ page }) => {
  await page.goto('/');
  await toCreation(page);
  await page.getByRole('button', { name: /Female/ }).click();
  await page.getByRole('textbox', { name: 'Your name' }).fill('Draft Keeper');
  await page.getByRole('button', { name: /Fox/ }).click();
  const steps = page.getByRole('navigation', { name: 'Steps' });
  await steps.getByRole('button', { name: /Heaven/ }).click();
  await expect(page.getByText(/replaces your root, body and fortune together/)).toBeVisible();
  await page.getByRole('button', { name: /^Next: Your path/ }).click();
  await page.getByText('Jian Cultivation').first().click();
  await page.locator('[data-tour="manual"] button.card').first().click();

  await page.reload();
  await toCreation(page);
  // Back on the step it was on, with every choice as it was.
  await expect(steps.getByRole('button', { name: /Your path/ })).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('[data-tour="manual"] button.card[aria-pressed="true"]')).toHaveCount(1);
  await expect(page.locator('[data-tour="path"] button.card[aria-pressed="true"]')).toContainText('Jian');
  await page.getByRole('button', { name: '← Back' }).click();
  await page.getByRole('button', { name: '← Back' }).click();
  await expect(page.getByRole('textbox', { name: 'Your name' })).toHaveValue('Draft Keeper');
  await expect(page.getByRole('button', { name: /Fox/ })).toHaveAttribute('aria-pressed', 'true');

  await steps.getByRole('button', { name: /A last look/ }).click();
  const look = page.getByRole('region', { name: 'A last look' });
  await expect(look.getByText('Draft Keeper')).toBeVisible();
  await expect(look.getByText('Fixed for this life')).toBeVisible();
  // A change from the last look comes back to it in one press, the rest kept (the UI review, 2026-12-09).
  await look.getByRole('button', { name: 'Change name' }).click();
  await expect(page.getByText('Step 1 of 4')).toBeVisible();
  await page.getByRole('textbox', { name: 'Your name' }).fill('Draft Changed');
  await page.getByRole('button', { name: 'Back to the last look' }).click();
  await expect(look.getByText('Draft Changed')).toBeVisible();
  await expect(look.getByText('Jian Cultivation')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back to the last look' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Begin cultivating' }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
});
