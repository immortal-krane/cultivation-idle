import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openWorld, standOn, walk, walkFor, wilds, WCAG } from './walking';

// Exploring a region (docs/SPEC.md (M19), M19.5): gathering by hand, landmarks found by walking onto
// them, secrets searched out, the region's map, and a waystone that sets you on the road. What each
// is worth is the engine's (src/engine/explore.test.ts); where each stands is the layout's
// (src/world3d/wilds.test.ts). These check that the keys and the screens reach them.

test.describe('exploring a region', () => {
  // Drawn in software here, as the walking tests are (e2e/walk.spec.ts): two minutes each.
  test.describe.configure({ timeout: 180_000 });
  test('a spot is gathered by hand, and says when it will grow back', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const { spots } = await wilds(page);
    const grass = spots.find((s) => s.actionId === 'gather_spirit_grass')!;
    await standOn(page, grass.x, grass.z);
    await expect(page.getByRole('button', { name: 'Gather Spirit Grass' })).toBeVisible();
    // A moment gathering (too short to catch reliably under load), then what it gave: given room, as
    // the scene draws in software and a loaded machine can hold the page up for seconds.
    await page.keyboard.press('KeyF');
    await expect(page.locator('.walk-toast')).toHaveText(/^You gather \d+ Spirit Grass/, { timeout: 15_000 });
    // Picked: the prompt says so, and is not something to press.
    await expect(page.getByText('Spirit Grass: Picked. It grows back in 3 days.')).toBeVisible();
    await expect(page.getByRole('button', { name: /Gather Spirit Grass/ })).toHaveCount(0);
  });

  test('a landmark is found by walking onto it, and tells its story', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const { landmarks } = await wilds(page);
    const pine = landmarks.find((l) => l.id === 'patriarchPine')!;
    await standOn(page, pine.x + pine.r - 1.5, pine.z);
    const card = page.getByRole('region', { name: 'The First Patriarch’s Pine' });
    await expect(card).toBeVisible();
    await expect(card).toContainText('Landmark found');
    await expect(card).toContainText('Dao of Wood');
    expect((await new AxeBuilder({ page }).include('.walk-found').withTags(WCAG).analyze()).violations).toEqual([]);
    await card.getByRole('button', { name: 'Close' }).click();
    await expect(card).toHaveCount(0);
    // Once: standing there again finds nothing new.
    await standOn(page, pine.x + pine.r - 2, pine.z + 1);
    // Frames enough to have found it, if it were to be found (walkFor, walking.ts).
    await walkFor(page, 0.5);
    await expect(card).toHaveCount(0);
  });

  test('a secret is searched out once, and shows what was in it', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const { secrets } = await wilds(page);
    const cairn = secrets.find((s) => s.id === 'azureCairn')!;
    await standOn(page, cairn.x + 1, cairn.z);
    await page.getByRole('button', { name: 'Search the cairn' }).click();
    const found = page.getByRole('dialog', { name: 'An outer disciple’s cairn' });
    await expect(found).toBeVisible();
    await expect(found).toContainText('400 spirit stones');
    await expect(found).toContainText('Qi Gathering Pill');
    expect((await new AxeBuilder({ page }).include('.modal').withTags(WCAG).analyze()).violations).toEqual([]);
    await found.getByRole('button', { name: 'Walk on' }).click();
    await expect(found).toHaveCount(0);
    // Found: there is nothing left to search.
    await expect(page.getByRole('button', { name: 'Search the cairn' })).toHaveCount(0);
  });

  test('M opens the region’s map, which writes out what it shows; Escape goes back to walking', async ({ page }) => {
    await openWorld(page);
    const scene = await walk(page);
    await page.keyboard.press('KeyM');
    const map = page.getByRole('dialog', { name: 'Map of Azure Cloud Foothills' });
    await expect(map).toBeVisible();
    await expect(map.getByRole('img')).toBeVisible();
    await expect(map.getByRole('heading', { name: /Landmarks 0 of 3/ })).toBeVisible();
    await expect(map.getByRole('heading', { name: /Secrets 0 of 3/ })).toBeVisible();
    await expect(map).toContainText('To Blackwind Marsh, to the south');
    // The hints, before anything is found.
    await expect(map).toContainText('where the sect’s bells could not hear her');
    expect((await new AxeBuilder({ page }).include('.modal').withTags(WCAG).analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(map).toHaveCount(0);
    await expect(scene).toBeVisible();
    // The Map button does the same; a phone's is its corner map.
    await page.getByRole('button', { name: /^(Map( M)?|Map of the region: open the full map)$/ }).first().click();
    await expect(map).toBeVisible();
  });

  test('a waystone sets you on the road to where it points', async ({ page }) => {
    await openWorld(page);
    await walk(page);
    const { waystones } = await wilds(page);
    const way = waystones.find((w) => w.to === 'blackwindMarsh')!;
    await standOn(page, way.x, way.z);
    await page.getByRole('button', { name: 'Read the waystone: to Blackwind Marsh' }).click();
    const sheet = page.getByRole('dialog', { name: 'The road to Blackwind Marsh' });
    await expect(sheet).toContainText('3 days');
    await expect(sheet).toContainText('360 spirit stones');
    // Not yet: back to the road.
    await sheet.getByRole('button', { name: 'Not yet' }).click();
    await expect(sheet).toHaveCount(0);
    await page.getByRole('button', { name: 'Read the waystone: to Blackwind Marsh' }).click();
    await sheet.getByRole('button', { name: 'Set out' }).click();
    // On the road: the walk is over, and the World page says where you are going.
    await expect(page.locator('.walk-mode')).toHaveCount(0);
    await expect(page.locator('#main')).toContainText(/Blackwind Marsh/);
    await expect(page.getByRole('button', { name: /^Walk / })).toBeDisabled();
  });
});
