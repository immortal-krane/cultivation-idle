import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fillCreation } from './creation';
import { readStory } from './story';

test('origin story stays legible from the first frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
  const stage = page.locator('.story-stage');
  await expect(stage).toBeVisible({ timeout: 30_000 });
  await readStory(page);
  // Freeze the real entrance before creation completes. A settled screenshot misses the dim frame.
  await page.addStyleTag({ content: '.story-stage, .story-figure { animation-play-state: paused !important; }' });
  await fillCreation(page);
  await expect(stage.locator('.story-text p').first()).toBeVisible();
  for (const time of [40, 120, 450]) {
    const opacity = await stage.evaluate((root, ms) => {
      for (const animation of root.getAnimations({ subtree: true })) {
        if (animation instanceof CSSAnimation && animation.animationName.startsWith('story-')) animation.currentTime = ms;
      }
      return getComputedStyle(root).opacity;
    }, time);
    expect(opacity).toBe('1');
    const { violations } = await new AxeBuilder({ page }).include('.story-stage').withRules(['color-contrast']).analyze();
    expect(violations, 'story contrast at ' + time + 'ms').toEqual([]);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stage.locator('.story-figure')).toHaveCSS('animation-name', 'none');
});

test('cultivation headers follow the pane inset during a resize', async ({ page }) => {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  await page.addInitScript((s) => {
    localStorage.setItem('ascendant-dao:local:0', JSON.stringify(s));
    localStorage.setItem('ascendant-dao:settings:v1', JSON.stringify({
      theme: 'cinnabar', reducedMotion: true, textSize: 'larger', compactHeader: true,
    }));
  }, save);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('.cult-band')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.page-roads')).toBeVisible();
  const main = page.locator('#main');
  for (const width of [390, 1280, 760, 761, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    // Reproduce the mobile inset on a desktop viewport without relying on a specific frame rate.
    for (const inset of ['', '12px']) {
      const result = await main.evaluate((pane, value) => {
        pane.style.setProperty('--page-inset', value);
        const bounds = pane.getBoundingClientRect();
        const right = bounds.left + pane.clientWidth;
        const edges = [...pane.querySelectorAll('.cult-band, .page-roads')].flatMap((el) => {
          const rect = el.getBoundingClientRect();
          return [Math.abs(rect.left - bounds.left), Math.abs(rect.right - right)];
        });
        return { padding: getComputedStyle(pane).paddingRight, over: Math.max(...edges, pane.scrollWidth - pane.clientWidth) };
      }, inset);
      expect(result.padding).toBe(inset || (width <= 760 ? '12px' : '28px'));
      expect(result.over).toBeLessThanOrEqual(1);
    }
    await main.evaluate((el) => el.style.removeProperty('--page-inset'));
  }
});
