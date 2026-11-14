import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The day's fortune sticks (src/ui/DailyFortune.tsx): a card at the top of the page on the first
// visit of a new day. A save last played yesterday opens on today's.

const KEY = 'ascendant-dao:local:0';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function openOnANewDay(page: Page) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.action = null;
  await page.addInitScript(
    ([k, v]) => {
      // Only on the first load: the reload in the test below must find today already drawn.
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      const s = JSON.parse(v);
      const y = new Date(Date.now() - 86_400_000);
      s.daily = { ...s.daily, date: `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`, streak: 4 };
      localStorage.setItem(k, JSON.stringify(s));
    },
    [KEY, JSON.stringify(save)] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 3; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
}

async function audit(page: Page, context: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`), context).toEqual([]);
}

test.describe('the day’s fortune', () => {
  test('a new day offers the sticks, and drawing one reads the day', async ({ page }) => {
    await openOnANewDay(page);
    const card = page.getByRole('region', { name: 'Today’s fortune' });
    await expect(card).toBeVisible();
    // Yesterday was the fourth day running; today is the fifth.
    await expect(card).toContainText('5th day in a row');
    // Its words get a real line: on a phone they were once squeezed beside the buttons to one word
    // a line, the card taller than the screen.
    const words = await card.locator('.daily-invite-text').boundingBox();
    expect(words!.width, 'the invitation is squeezed into a sliver').toBeGreaterThan(180);
    await audit(page, 'the fortune card, before the draw');

    await card.getByRole('button', { name: 'Shake the sticks' }).click();
    await expect(card).toContainText(/Stick \d+ of 100/);
    await expect(card).toContainText(/Great Fortune|Fortune|Balanced|Misfortune|Great Misfortune/);
    await expect(card.getByRole('listitem')).toHaveCount(3);
    await audit(page, 'the fortune card, drawn');

    await card.getByRole('button', { name: 'Begin the day' }).click();
    await expect(card).toHaveCount(0);
    // And it stays drawn for the rest of the day.
    await page.reload();
    // The main menu comes first on every load (roadmap stage 37).
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole('region', { name: 'Today’s fortune' })).toHaveCount(0);
  });

  test('"Not today" puts it away without a word more', async ({ page }) => {
    await openOnANewDay(page);
    const card = page.getByRole('region', { name: 'Today’s fortune' });
    await card.getByRole('button', { name: 'Not today' }).click();
    await expect(card).toHaveCount(0);
  });
});
