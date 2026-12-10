import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// Small things that save time (roadmap stage 52, releases 1 and 2): the routine work players named in
// the poll, each done from where the need shows up. docs/STAGE-52-SAVE-TIME-R1-PLAN.md and -R2-PLAN.md.

const KEY = 'ascendant-dao:local:0';

type G = Record<string, (...a: unknown[]) => unknown> & { state: Record<string, unknown> & { bank: Record<string, number>; activityQueue: unknown[] } };

async function enter(page: Page, edit: (save: Record<string, any>) => void = () => {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  delete save.sum;
  save.activityQueue = [];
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

// Run a function against the page's game (exposed as window.__game in the a11y build): sent as text,
// since a function cannot cross into the page with its argument.
const game = (page: Page, fn: (g: G) => unknown) => page.evaluate(`(${fn.toString()})(window.__game)`);

test('every finished daily task is claimed in one press, with one receipt', async ({ page }) => {
  await enter(page);
  await game(page, (g) => {
    const s = g.state as unknown as { daily: { tasks: { claimed: boolean; base: number; target: number }[] } };
    s.daily.tasks.forEach((t) => {
      t.claimed = false;
      t.base = 0;
      t.target = 1;
    });
    (g.commit as () => void)();
  });
  await go(page, 'Overview');
  const claim = page.getByRole('button', { name: /^Claim (it|all \d)$/ });
  await expect(claim).toBeVisible();
  // As many as the button names are claimed by the one press (the rest are not done yet).
  const label = (await claim.innerText()).trim();
  const ready = label === 'Claim it' ? 1 : Number(label.replace(/\D/g, ''));
  await claim.click();
  // The receipt on the page, or the Chronicle's line where it says the same.
  await expect(page.getByText(/daily tasks? claimed|Claimed \d+ daily tasks?/).first()).toBeVisible();
  const claimed = await game(page, (g) => (g.state as unknown as { daily: { tasks: { claimed: boolean }[] } }).daily.tasks.filter((t) => t.claimed).length);
  expect(claimed).toBe(ready);
});

test('a missing ingredient opens its source, and Back returns to the same plan', async ({ page }) => {
  await enter(page, (save) => {
    save.bank.copper_ore = 0;
  });
  await go(page, 'Artifact Forging');
  const queue = page.locator('details.work-queue');
  await queue.evaluate((d) => ((d as HTMLDetailsElement).open = true));
  await queue.getByLabel('Recipe to queue').selectOption('forge_refining_stone');
  // A new craft starts on "how many to make"; this plan is counted in times.
  await queue.getByLabel('How long').selectOption('times');
  await queue.getByLabel('How many times').fill('7');
  await queue.getByText(/^Plan this batch/).click();
  await queue.getByRole('button', { name: /^Go to Spirit Copper in Mining/ }).click();
  const bar = page.getByRole('region', { name: 'Back to your plan' });
  await expect(bar).toContainText('Refining Stone ×7');
  await expect(page.getByRole('heading', { name: 'Mining' }).first()).toBeVisible();
  await bar.getByRole('button', { name: /^Back to / }).click();
  const back = page.locator('details.work-queue');
  await expect(back.getByLabel('Recipe to queue')).toHaveValue('forge_refining_stone');
  await expect(back.getByLabel('How many times')).toHaveValue('7');
  await expect(back.getByText(/^Plan this batch \(7 times\)/)).toBeVisible();
});

test('a stuck job plans what it is missing just before itself', async ({ page }) => {
  await enter(page, (save) => {
    save.bank.copper_ore = 0;
  });
  await game(page, (g) => {
    (g.queueCraft as (a: string, n: number) => boolean)('forge_refining_stone', 2);
    (g.runQueue as () => void)();
  });
  await go(page, 'Artifact Forging');
  const queue = page.locator('details.work-queue');
  await queue.evaluate((d) => ((d as HTMLDetailsElement).open = true));
  await queue.getByRole('button', { name: /^Plan the missing/ }).click();
  const order = await game(page, (g) => (g.state.activityQueue as { actionId: string }[]).map((j) => j.actionId));
  expect(order).toEqual(['mine_copper', 'forge_refining_stone']);
});

test('the queue kept as a routine loads again with its supplies worked out afresh', async ({ page }) => {
  await enter(page, (save) => {
    save.bank.copper_ore = 5;
  });
  await game(page, (g) => (g.queueBatchPlan as (a: string, n: number) => number)('forge_refining_stone', 5));
  await go(page, 'Artifact Forging');
  const queue = page.locator('details.work-queue');
  await queue.evaluate((d) => ((d as HTMLDetailsElement).open = true));
  await queue.getByText(/^Routines/).click();
  await queue.getByLabel('Name for the routine').fill('Stones');
  await queue.getByRole('button', { name: 'Keep the queue as a routine' }).click();
  await game(page, (g) => {
    g.state.activityQueue.length = 0;
    g.state.bank.copper_ore = 100;
    (g.commit as () => void)();
  });
  await queue.getByRole('button', { name: 'Load', exact: true }).click();
  await expect(queue.getByText(/Adds 1 job/)).toBeVisible();
  await queue.getByRole('button', { name: /^Add 1/ }).click();
  const order = await game(page, (g) => (g.state.activityQueue as { actionId: string }[]).map((j) => j.actionId));
  expect(order).toEqual(['forge_refining_stone']);
});

test('a queued job changes in place', async ({ page }) => {
  await enter(page, (save) => {
    save.bank.copper_ore = 1000;
  });
  await game(page, (g) => {
    (g.queueCraft as (a: string, n: number) => boolean)('forge_refining_stone', 3);
    (g.meditate as () => void)();
  });
  await go(page, 'Artifact Forging');
  const queue = page.locator('details.work-queue');
  await queue.evaluate((d) => ((d as HTMLDetailsElement).open = true));
  await queue.getByRole('button', { name: 'Change Refining Stone' }).click();
  const edit = queue.getByRole('group', { name: 'Change Refining Stone' });
  await edit.getByLabel('How many times').fill('9');
  await edit.getByRole('button', { name: 'Change', exact: true }).click();
  const qty = await game(page, (g) => (g.state.activityQueue as { qty: number }[])[0].qty);
  expect(qty).toBe(9);
});

test('several things are marked as junk in a row, and every empty field is planted in one press', async ({ page }) => {
  await enter(page, (save) => {
    save.junk = [];
    save.farming.plots = save.farming.plots.map(() => ({ crop: null, growthSec: 0, fertilized: false }));
  });
  await go(page, 'Storage Ring');
  await page.getByRole('button', { name: 'Mark junk by pressing items' }).click();
  const slots = page.locator('.bank-slot');
  for (const i of [3, 4, 5]) await slots.nth(i).click();
  const marked = await game(page, (g) => (g.state as unknown as { junk: string[] }).junk.length);
  expect(marked).toBeGreaterThanOrEqual(3);
  await page.getByRole('button', { name: 'Done marking junk' }).click();

  await go(page, 'Spirit Farming');
  const pick = page.getByLabel('Crop for every empty field');
  await pick.selectOption({ index: 1 });
  await page.getByRole('button', { name: /^Plant \d+ fields?$/ }).click();
  const empty = await game(page, (g) => (g.state as unknown as { farming: { plots: { crop: string | null }[] } }).farming.plots.filter((p) => !p.crop).length);
  expect(empty).toBeLessThan(2);
});
