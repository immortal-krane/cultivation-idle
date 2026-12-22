import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The Dao Companion page.
//
// The cast went from twelve to twenty-eight without this page being looked at again, and the
// result was eight identical "A stranger on the road" cards filling half a three-thousand-pixel
// page and burying the six people you actually knew. The rule that stops that happening again is
// that somebody you have not met is worth one line, not one card.

const KEY = 'ascendant-dao:local:0';

function cultivator(gender: 'male' | 'female', partner: string | null = null): string {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.player.gender = gender;
  save.action = null;
  if (partner) {
    save.companions = { ...save.companions, partner, met: [partner], affinity: { [partner]: 90 }, bond: 200, vowAt: Date.now() };
  }
  return JSON.stringify(save);
}

async function openCompanions(page: Page, save: string) {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, save] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  const away = page.getByRole('dialog');
  if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click();
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'Dao Companion' }).first().click();
}

test.describe('the Dao Companion page', () => {
  test('shows the people you know as cards and the rest as one line each', async ({ page }) => {
    await openCompanions(page, cultivator('male'));

    // Nobody you have not met gets a card of their own any more.
    await expect(page.getByText('A stranger on the road')).toHaveCount(0);
    await expect(page.getByText('Not yet met')).toBeVisible();

    // The hints are all there, folded, and each is a list item rather than a panel.
    await page.getByText('Not yet met').click();
    const hints = page.locator('.meet-hints li');
    await expect(hints.first()).toBeVisible();
    expect(await hints.count()).toBeGreaterThan(4);
  });

  test('offers only the opposite sex for the vow, and the same number either way', async ({ page }) => {
    // Everyone else you know is a friend, in a folded section of their own, and never offered the vow.
    const kindred = page.getByRole('region', { name: 'Kindred spirits' });
    await openCompanions(page, cultivator('male'));
    const asMan = await kindred.locator('.card').count();
    await expect(kindred.getByText('the Azure Prodigy')).toHaveCount(0); // Lin Tian is a man
    await page.getByText(/^Friends/).click();
    const friends = page.getByRole('region', { name: 'Friends' });
    await expect(friends.getByText('the Azure Prodigy')).toBeVisible();
    await expect(friends.getByText('Propose the Dao vow')).toHaveCount(0);

    await openCompanions(page, cultivator('female'));
    const asWoman = await kindred.locator('.card').count();
    await expect(kindred.getByText('the Frost Lotus')).toHaveCount(0); // Su Meiyue is a woman

    // An uneven cast would mean one kind of player simply gets fewer people to choose from.
    expect(asWoman, 'one gender is offered a shorter list').toBe(asMan);
  });

  test('the page is a screen, not a scroll', async ({ page }) => {
    await openCompanions(page, cultivator('male'));
    // The note of time away is not the page's: with a fixture save some days old it stands above it.
    const away = page.getByRole('button', { name: 'Put this away' });
    if (await away.isVisible()) await away.click();
    await expect(away).toHaveCount(0);
    const height = await page.locator('#main').evaluate((el) => el.scrollHeight);
    // Six real cards tile two-up on a desktop and stack on a phone, so the bound has to know which
    // it is looking at. It was 3107px on a desktop when eight placeholders were padding it out.
    const width = page.viewportSize()?.width ?? 1280;
    // Real people may lengthen it; padding may not. The bound was set for six kindred spirits, and
    // grows by one card for each real one past six (two archers joined the cast in roadmap stage 41).
    const cards = await page.locator('#main [aria-label="Kindred spirits"] .card').count();
    const extra = Math.max(0, cards - 6);
    // Each card also carries one line of what that person waits on or what opens next (the
    // Foundations audit, 8 Dec 2026): about 24px a card where they stack on a phone.
    const ceiling = width >= 700 ? 2200 + extra * 190 : 3000 + extra * 380 + cards * 24;
    expect(height, `the companions page is ${height}px tall at ${width}px wide, with ${cards} kindred spirits`).toBeLessThan(ceiling);
  });

  test('a cultivator with a partner sees the bond, not just the candidates', async ({ page }) => {
    await openCompanions(page, cultivator('male', 'suMeiyue'));
    await expect(page.getByText('Bond level')).toBeVisible();
    await expect(page.getByText('No Dao companion')).toHaveCount(0);
    // And their partner is not also offered as somebody to court.
    await expect(page.locator('#main .card').filter({ hasText: 'Su Meiyue' })).toHaveCount(0);
  });
});
