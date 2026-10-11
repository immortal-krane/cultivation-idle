import { describe, expect, it } from 'vitest';
import { COMBO_WINDOW, DODGE_COOLDOWN, DODGE_DIST, MOVE_SEC } from './moves';
import { siteFor } from './site';
import { Walker } from './walker';

// The fighting moves (moves.ts), as the walker keeps them.

const still = { forward: 0, right: 0, sprint: false, jump: false };

function walker(): Walker {
  const w = new Walker(siteFor('azureFoothills'));
  w.hold(still);
  return w;
}

function run(w: Walker, seconds: number) {
  for (let t = 0; t < seconds; t += 1 / 60) w.tick(1 / 60);
}

describe('fighting moves', () => {
  it('strikes in quick succession run through the combo’s three cuts, and start again after a pause', () => {
    const w = walker();
    const cuts: number[] = [];
    for (let i = 0; i < 4; i++) {
      w.strike(null);
      cuts.push(w.move!.combo);
      run(w, 0.6);
    }
    expect(cuts).toEqual([0, 1, 2, 0]);
    run(w, COMBO_WINDOW + 0.2);
    w.strike(null);
    expect(w.move!.combo).toBe(0);
  });

  it('a move plays for its time and then the figure is free', () => {
    const w = walker();
    w.heavy(null);
    expect(w.move?.kind).toBe('heavy');
    run(w, MOVE_SEC.heavy + 0.05);
    expect(w.move).toBeNull();
  });

  it('a roll carries you the way you push, quickly, a blow misses you during it, and it must recover', () => {
    const w = walker();
    const from = { ...w.mover };
    w.hold({ ...still, right: 1 });
    expect(w.dodge()).toBe(true);
    expect(w.dodging).toBe(true);
    // A flinch does not stop a roll.
    w.flinch();
    expect(w.move?.kind).toBe('dodge');
    run(w, MOVE_SEC.dodge + 0.02);
    w.hold(still);
    const moved = Math.hypot(w.mover.x - from.x, w.mover.z - from.z);
    expect(moved).toBeGreaterThan(DODGE_DIST * 0.8);
    expect(w.dodging).toBe(false);
    // Not again at once.
    expect(w.dodge()).toBe(false);
    run(w, DODGE_COOLDOWN);
    expect(w.dodge()).toBe(true);
  });

  it('a roll still carries you on a slow machine, where one frame is longer than the roll', () => {
    const w = walker();
    const from = { ...w.mover };
    w.dodge();
    for (let i = 0; i < 4; i++) w.tick(0.7);
    expect(Math.hypot(w.mover.x - from.x, w.mover.z - from.z)).toBeGreaterThan(DODGE_DIST * 0.8);
  });

  it('a struck figure flinches, unless it is in the middle of a heavy blow', () => {
    const w = walker();
    w.flinch();
    expect(w.move?.kind).toBe('flinch');
    w.heavy(null);
    w.flinch();
    expect(w.move?.kind).toBe('heavy');
  });

  it('effects are queued for the scene, and gone once they have played', () => {
    const w = walker();
    w.addFx('arc', w.mover.x, w.mover.z, 0, 0, '#ffffff');
    expect(w.fx).toHaveLength(1);
    run(w, 1);
    expect(w.fx).toHaveLength(0);
  });
});
