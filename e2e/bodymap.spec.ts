import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ACUPOINTS, MAJOR_ACUPOINTS } from '../src/data/cycles';
import { STORY_BEATS } from '../src/data/story';

async function enter(page: Page) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  save.lastUpdate = Date.now();
  save.action = null;
  save.player.realm = 17;
  save.player.stage = 0;
  save.circulation.route = 'greatDao';
  save.circulation.opened = Object.keys(ACUPOINTS);
  save.gates.opened = MAJOR_ACUPOINTS.map((g) => g.id);
  save.story.seen = STORY_BEATS.map((b) => b.id);
  save.story.queue = [];
  save.tutorial.off = true;
  await page.addInitScript((s) => {
    localStorage.setItem('ascendant-dao:local:0', s);
    localStorage.setItem('ascendant-dao:settings:v1', JSON.stringify({
      muted: true, detail: 3, detailChosen: true, statsAsked: true, skipMenu: true, visualEffects: true,
    }));
  }, JSON.stringify(save));
  await page.goto('/');
  await expect(page.locator('.bodymap')).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    const dialog = page.getByRole('dialog');
    if (!(await dialog.isVisible())) break;
    await dialog.getByRole('button').last().click();
  }
}

test('the full character and immortal halo fit on both pages without stretching or horizontal overflow', async ({ page }, info) => {
  if (info.project.name === 'phone') await page.setViewportSize({ width: 375, height: 812 });
  await enter(page);
  for (const name of ['Qi Cultivation', 'Meridians']) {
    if (name === 'Meridians') {
      const menu = page.getByRole('button', { name: 'Open menu' });
      if (await menu.isVisible()) await menu.click();
      await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /^Meridians/ }).first().click();
    }
    const figure = page.locator('.bodymap-figure');
    await expect(figure).toBeVisible();
    const metrics = await figure.locator('svg.bodymap').evaluate((el: SVGSVGElement) => {
      const view = el.viewBox.baseVal;
      const halo = el.querySelector<SVGGElement>('.dt-halo')!.getBBox();
      const image = el.querySelector<SVGImageElement>('image');
      const rect = el.getBoundingClientRect();
      return {
        haloFits: halo.x >= view.x && halo.y >= view.y && halo.x + halo.width <= view.x + view.width && halo.y + halo.height <= view.y + view.height,
        imageRatio: image ? image.width.baseVal.value / image.height.baseVal.value : null,
        width: rect.width, height: rect.height,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(metrics.haloFits, `${name}: the crown is clipped`).toBe(true);
    // The seated painting (art/cultivators/qi.png) is square and shown up to 420 wide; without the
    // art, the standing chart (2:3) or the drawn figure keeps the narrower column.
    const seated = await figure.locator('svg.bodymap.seated').count();
    if (metrics.imageRatio !== null) expect(metrics.imageRatio).toBeCloseTo(seated ? 1 : 2 / 3);
    expect(metrics.height).toBeLessThanOrEqual(480);
    expect(metrics.width).toBeLessThanOrEqual(seated ? 420 : 280);
    expect(metrics.overflow).toBeLessThanOrEqual(1);
    await figure.locator('svg.bodymap').scrollIntoViewIfNeeded();
    await page.locator('.cult-road-page, .circulation-panel').first().screenshot({ path: info.outputPath(`${name.toLowerCase()}.png`), animations: 'disabled' });
  }
});

test('the moving qi stays on the displayed route through the arms and torso', async ({ page }) => {
  await enter(page);
  await page.getByRole('button', { name: 'Enter meditation', exact: true }).click();
  const pulse = page.locator('.bodymap > circle.qi-pulse:not(.partner)');
  await expect(pulse).toHaveCount(1);
  for (let sample = 0; sample < 5; sample++) {
    const distance = await pulse.evaluate((el: SVGCircleElement) => {
      const x = el.cx.baseVal.value;
      const y = el.cy.baseVal.value;
      const lines = [...el.ownerSVGElement!.querySelectorAll<SVGLineElement>('.route-seg')];
      return Math.min(...lines.map((line) => {
        const ax = line.x1.baseVal.value;
        const ay = line.y1.baseVal.value;
        const dx = line.x2.baseVal.value - ax;
        const dy = line.y2.baseVal.value - ay;
        const length2 = dx * dx + dy * dy;
        const t = length2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length2)) : 0;
        return Math.hypot(x - ax - t * dx, y - ay - t * dy);
      }));
    });
    expect(distance, 'the pulse has left its drawn channel').toBeLessThan(0.01);
    await page.waitForTimeout(160);
  }
});
