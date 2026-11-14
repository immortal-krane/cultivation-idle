import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// The front of the game: the title screen, its menu, and the backdrop behind them.
//
// This suite runs with cloud accounts off (see playwright.config.ts), so it can prove everything
// the title screen does except the roster, which needs a signed-in account to exist.

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('the title screen', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('the game opens on a title, not on a form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible();
    const menu = page.getByRole('navigation', { name: 'Main menu' });
    await expect(menu).toBeVisible();
    // No save on this device yet, so the way in is a beginning. Accounts are off in this suite, so
    // there is no Account door either.
    await expect(menu.getByRole('button', { name: 'Begin your journey' })).toBeVisible();
    await expect(menu.getByRole('button', { name: 'Settings' })).toBeVisible();
    await expect(menu.getByRole('button', { name: 'Updates' })).toBeVisible();
    await expect(menu.getByRole('button', { name: 'About' })).toBeVisible();
    await expect(menu.getByRole('button', { name: 'Account' })).toBeHidden();
  });

  test('the backdrop is decoration, and says so', async ({ page }) => {
    const backdrop = page.locator('.backdrop');
    await expect(backdrop).toHaveCount(1);
    // It carries no information, so it must not be announced, and must never eat a click meant
    // for the menu sitting on top of it.
    await expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    await expect(backdrop).toHaveCSS('pointer-events', 'none');
  });

  test('settings can be changed before the game starts', async ({ page }) => {
    await page.getByRole('button', { name: 'Settings' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Master volume')).toBeVisible();
    await expect(dialog.getByText('Reduced motion')).toBeVisible();
  });

  test('about names the build, so a bug report can name it too', async ({ page }) => {
    await page.getByRole('button', { name: 'About' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Version')).toBeVisible();
    await expect(dialog.getByText(/^\d+\.\d+\.\d+$/)).toBeVisible();
  });

  test('the title passes WCAG A and AA', async ({ page }) => {
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length}x ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });

  test('the door opens onto the game', async ({ page }) => {
    await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
    await expect(page.getByRole('heading', { name: 'Who Are You?' })).toBeVisible({ timeout: 15_000 });
  });
});
