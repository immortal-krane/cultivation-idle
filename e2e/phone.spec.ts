import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openWorld, untilWalked, walk, walkFor, where, WCAG } from './walking';

// The 3D scene draws in software here (see e2e/walk.spec.ts): two minutes a test.
test.describe.configure({ timeout: 120_000 });

// Walking on a phone (docs/SPEC.md (M19), M19.8): the thumbstick walks the figure, the buttons jump
// and strike, the controls fold away, and the drawing starts lighter. The rules of the stick and the
// pinch are src/world3d/touch.test.ts. Run as a phone (Pixel 7, a coarse pointer) and, where it
// matters, as a computer, which must not get the phone's controls.

test.describe('walking on a phone', () => {
  test('the stick walks the figure, and letting go stops it', async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('phone'), 'a phone’s controls');
    await openWorld(page);
    await walk(page);
    const stick = page.getByRole('application', { name: /Walk: push the stick/ });
    await expect(stick).toBeVisible();
    const start = (await where(page))!;
    const box = (await stick.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    // Pushed up, which is forward: away from the camera, up the street. Judged by the walk's own
    // time, not the wall's (untilWalked, walking.ts).
    await untilWalked(page, async () => {
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      await page.mouse.move(cx, cy - 40, { steps: 4 });
    }, (m) => Math.hypot(m.x - start.x, m.z - start.z) > 2, 'the stick did not walk the figure');
    await page.mouse.up();
    // Let go: it stops.
    const stopped = (await where(page))!;
    await walkFor(page, 0.6);
    const after = (await where(page))!;
    expect(Math.hypot(after.x - stopped.x, after.z - stopped.z)).toBeLessThan(1.5);
  });

  test('the buttons jump and strike, and the controls fold away, all passing the audit', async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('phone'), 'a phone’s controls');
    await openWorld(page);
    await walk(page);
    const swings = () => page.evaluate(() => (window as unknown as { __walker: { swings: number } }).__walker.swings);
    const before = await swings();
    await page.getByRole('button', { name: 'Strike' }).click();
    await expect.poll(swings).toBe(before + 1);
    // Watched from inside the page, every frame: in software rendering a jump is in the air for a
    // frame or two, half a second, and checks from outside at their own pace can fall either side.
    const airborne = page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          const end = performance.now() + 5000;
          const look = () => {
            const m = (window as unknown as { __walk?: { grounded: boolean } }).__walk;
            if (m && !m.grounded) resolve(true);
            else if (performance.now() > end) resolve(false);
            else requestAnimationFrame(look);
          };
          requestAnimationFrame(look);
        }),
    );
    await page.getByRole('button', { name: 'Jump' }).click();
    expect(await airborne, 'Jump did not lift the figure off the ground').toBe(true);
    await expect(page.getByRole('button', { name: /^Burst, \d+ qi$/ })).toBeVisible();
    // The list of controls is folded, and opens.
    const controls = page.getByRole('complementary', { name: 'Controls' });
    await expect(controls.getByText('Push the stick to walk')).toBeHidden();
    await controls.getByText('Controls', { exact: true }).click();
    await expect(controls.getByText('Push the stick to walk, all the way to run')).toBeVisible();
    expect((await new AxeBuilder({ page }).include('.walk-mode').withTags(WCAG).analyze()).violations).toEqual([]);
  });

  // A tablet with a keyboard: the walk took Space for a jump whatever held the focus, so the list
  // of controls could not be opened with it (the same fault as audit AD-0060 on the Cultivation page).
  test('Space on the list of controls opens it when it holds the keyboard focus', async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('phone'), 'a phone’s controls');
    await openWorld(page);
    await walk(page);
    const controls = page.getByRole('complementary', { name: 'Controls' });
    await expect(controls.getByText('Push the stick to walk')).toBeHidden();
    await controls.locator('summary').focus();
    await page.keyboard.press('Space');
    await expect(controls.getByText('Push the stick to walk, all the way to run')).toBeVisible();
  });

  test('draws lighter on a phone, and the switch changes it', async ({ page }, info) => {
    await openWorld(page);
    await walk(page);
    const phone = info.project.name.startsWith('phone');
    const controls = page.getByRole('complementary', { name: 'Controls' });
    if (phone) await controls.getByText('Controls', { exact: true }).click();
    const lighter = controls.getByRole('button', { name: /Lighter drawing/ });
    // On by default on a phone, off on a computer.
    await expect(lighter).toHaveAttribute('aria-pressed', phone ? 'true' : 'false');
    await lighter.click();
    await expect(lighter).toHaveAttribute('aria-pressed', phone ? 'false' : 'true');
    // A computer has no thumbstick.
    if (!phone) await expect(page.getByRole('application', { name: /Walk: push the stick/ })).toHaveCount(0);
  });
});
