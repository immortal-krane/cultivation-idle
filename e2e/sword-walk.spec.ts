import { expect, test, type Page } from '@playwright/test';
import { intoAFight, openWorld, walk, where } from './walking';

// The carried jian in the walk (src/world3d/sword.ts, swordDriver.ts): one sword, drawn from the
// scabbard into the hand on the frame the hand closes on the hilt, and home again; the guard and
// parry of Returning Mirror; the Guard button on a phone. The timing and the combo are unit tests
// (src/world3d/swordPlay.test.ts); these check what only the real scene can: where the sword is.

type Where = { toHand: number; toHip: number; jians: number; state: string; guard: boolean; tipUp: number };

/** Where the player's jian is: how far from the hand's socket and from the belt's. */
const sword = (page: Page) =>
  page.evaluate(() => {
    const w = (window as unknown as { __walker: { mover: { x: number; z: number }; sword: { state: string }; guard: { up: boolean } } }).__walker;
    const T = (window as unknown as { __three: { scene: { traverse: (f: (o: never) => void) => void } } }).__three;
    type O = { name: string; isMesh?: boolean; visible: boolean; parent: O | null; getWorldPosition: (v: unknown) => { x: number; y: number; z: number; distanceTo: (o: unknown) => number }; position: { clone: () => unknown } };
    const near = (o: O) => {
      const p = o.getWorldPosition(o.position.clone());
      return Math.hypot(p.x - w.mover.x, p.z - w.mover.z) < 2.5;
    };
    let hand: O | null = null;
    let hip: O | null = null;
    const jians: O[] = [];
    T.scene.traverse((o: O) => {
      if (o.name === 'SwordHand' && near(o)) hand = o;
      if (o.name === 'SwordHip' && near(o)) hip = o;
      // The jian is a group of its parts (one per paint), named Jian.
      if (o.name === 'Jian' && !o.isMesh && near(o)) {
        let shown = true;
        for (let p: O | null = o; p; p = p.parent) shown &&= p.visible;
        if (shown) jians.push(o);
      }
    });
    if (!hand || !hip || !jians.length) return null;
    // Measured at the gear's root, the grip: the Jian node inside carries the compressed mesh's
    // own offset (meshopt quantization), not where the sword is held.
    const root = (jians[0].parent ?? jians[0]) as O;
    const j = root.getWorldPosition(root.position.clone());
    const h = (hand as O).getWorldPosition((hand as O).position.clone());
    const b = (hip as O).getWorldPosition((hip as O).position.clone());
    // Which way the blade points, up (1) or down (-1): the gear's files lay it along -Z, turned
    // upright on the socket (swordDriver.ts, UPRIGHT).
    const tip = (root as unknown as { getWorldDirection: (v: unknown) => { y: number }; position: { clone: () => unknown } }).getWorldDirection(root.position.clone());
    return { toHand: h.distanceTo(j), toHip: b.distanceTo(j), jians: jians.length, state: w.sword.state, guard: w.guard.up, tipUp: -tip.y } as Where;
  });

async function swordsman(page: Page) {
  await openWorld(page);
  await walk(page);
  // The model, its sockets and the separate jian have arrived.
  await expect.poll(() => sword(page), { timeout: 120_000, intervals: [1000] }).not.toBeNull();
}

test.describe('the carried jian', () => {
  test.describe.configure({ timeout: 240_000 });

  test('is drawn into the hand and sheathed onto the belt, one sword, never between', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the keys are a desktop test; the phone has its own below');
    await swordsman(page);
    const sheathed = (await sword(page))!;
    expect(sheathed.jians).toBe(1);
    expect(sheathed.toHip).toBeLessThan(0.02);
    // Sheathed, it hangs point down from the belt, not out to the side (as it did when a bake
    // re-pointed the sockets, 2026-12-08); or level, on a model whose draw takes it level
    // (swordClips.ts, Timing.hang), and never pointing up.
    const hang = await page.evaluate(() => (window as unknown as { __walker: { timing: { hang?: string } } }).__walker.timing.hang ?? 'down');
    // Level: within 20 degrees either way (hers rises 18, as her draw's hand finds the hilt).
    if (hang === 'level') expect(Math.abs(sheathed.tipUp)).toBeLessThan(Math.sin((20 * Math.PI) / 180));
    else expect(sheathed.tipUp).toBeLessThan(-0.5);
    await page.keyboard.press('KeyX');
    // Every frame of the draw, it is on one socket or the other: on the belt, then in the hand.
    let left = false;
    await expect.poll(async () => {
      const s = (await sword(page))!;
      expect(s.jians).toBe(1);
      expect(Math.min(s.toHand, s.toHip)).toBeLessThan(0.02);
      if (s.toHand < 0.02 && s.toHip > 0.05) left = true;
      return left && s.state === 'drawn';
    }, { timeout: 60_000, intervals: [100] }).toBe(true);
    await page.keyboard.press('KeyX');
    await expect.poll(async () => {
      const s = (await sword(page))!;
      expect(s.jians).toBe(1);
      // Once the hand lets go, the blade slides home into the scabbard over SEAT_SEC
      // (swordDriver.ts, 2026-12-09) rather than hopping. Here the frames come seconds apart, so a
      // look can land inside that slide: between the sockets is allowed then, and only then.
      const sliding = s.state === 'sheathing' || s.state === 'sheathed';
      if (!sliding) expect(Math.min(s.toHand, s.toHip)).toBeLessThan(0.02);
      return s.state === 'sheathed' && s.toHip < 0.02;
    }, { timeout: 60_000, intervals: [100] }).toBe(true);
  });

  test('a strike from the sheath draws as it cuts; the guard parries a blow that meets it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the keys are a desktop test');
    await swordsman(page);
    await page.keyboard.press('KeyJ');
    const move = await page.evaluate(() => (window as unknown as { __walker: { move: { kind: string; fromSheath?: boolean } | null } }).__walker.move);
    expect(move).toMatchObject({ kind: 'strike', fromSheath: true });
    await expect.poll(async () => (await sword(page))!.toHand, { timeout: 30_000 }).toBeLessThan(0.02);
    // Hold I: the guard; a blow landing as it rises is parried.
    await page.keyboard.down('KeyI');
    await expect.poll(async () => (await sword(page))!.guard, { timeout: 30_000 }).toBe(true);
    await page.keyboard.up('KeyI');
    await expect.poll(async () => (await sword(page))!.guard).toBe(false);
    // A blow that lands as the guard rises is parried. Here the frames come seconds apart, so the
    // blow is sent the moment the guard is up (once the guard is ready to rise again).
    type W = { guardDown: () => void; guardUp: () => void; meetBlow: () => string; guard: { up: boolean } };
    await expect.poll(() => page.evaluate(() => {
      const w = (window as unknown as { __walker: W }).__walker;
      w.guardDown();
      if (!w.guard.up) {
        w.guardUp();
        return 'not ready';
      }
      const met = w.meetBlow();
      w.guardUp();
      return met;
    }), { timeout: 30_000 }).toBe('parried');
  });

  test('has a Guard button on a phone, in a fight, that guards while it is held, walking or not', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the touch controls are the phone\'s');
    await swordsman(page);
    // Guard is a fighting button (touchHud.ts): none out of a fight.
    const guard = page.getByRole('button', { name: /^Guard/ });
    await expect(guard).toHaveCount(0);
    await intoAFight(page);
    await expect(guard).toBeVisible();
    // This is about the button, not the timing of a parry (the test above): the beast's blows, which
    // beat a guard held too long down, meet it as parried while the guard is held here.
    await page.evaluate(() => {
      (window as unknown as { __walker: { meetBlow: () => string } }).__walker.meetBlow = () => 'parried';
    });
    const box = (await guard.boundingBox())!;
    // At least the 44 px a thumb needs.
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    await guard.dispatchEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true });
    // From the sheath the sword is drawn first; the guard rises once the hand has it.
    await expect.poll(async () => (await sword(page))!.guard, { timeout: 60_000 }).toBe(true);
    // The other thumb walks with the stick, and the guard stays up.
    const stick = page.getByRole('application', { name: /Walk: push the stick/ });
    const pad = (await stick.boundingBox())!;
    const start = (await where(page))!;
    await page.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2);
    await page.mouse.down();
    await page.mouse.move(pad.x + pad.width / 2, pad.y + pad.height / 2 - 40, { steps: 4 });
    await expect
      .poll(async () => {
        const m = (await where(page))!;
        return Math.hypot(m.x - start.x, m.z - start.z) > 0.5;
      }, { timeout: 30_000 })
      .toBe(true);
    expect((await sword(page))!.guard).toBe(true);
    // Lifting the Guard finger lowers it, the walking thumb still down.
    await guard.dispatchEvent('pointerup', { pointerId: 7, pointerType: 'touch', isPrimary: true });
    await expect.poll(async () => (await sword(page))!.guard).toBe(false);
    await page.mouse.up();
  });
});
