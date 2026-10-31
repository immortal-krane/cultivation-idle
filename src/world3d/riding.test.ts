import { describe, expect, it } from 'vitest';
import { BEAST_SPECIES } from '../data/beasts';
import type { Follower } from './followers';
import { mountFor, noMountReason, RIDE_PACE, seatHeight } from './riding';
import { siteFor } from './site';
import { Walker } from './walker';

// Riding a tamed beast through the walk (riding.ts): which beast carries you, how fast, and what
// puts you down again.

const beast = (species: string, uid = 1): Follower => ({ key: `beast:${uid}`, kind: 'beast', name: species, species });
const all = () => true;

describe('a mount', () => {
  it('is a big beast that has its model, the first one out with you', () => {
    expect(mountFor([beast('cloudFox'), beast('qilin', 2)], all)?.species).toBe('qilin');
    expect(mountFor([beast('cloudFox')], all)).toBeNull();
    expect(mountFor([beast('qilin')], () => false)).toBeNull();
    expect(mountFor([{ key: 'partner:x', kind: 'partner', name: 'X' }], all)).toBeNull();
  });

  it('says why there is nothing to ride', () => {
    expect(noMountReason([])).toMatch(/no beast/);
    expect(noMountReason([beast('jadeRabbit')])).toMatch(/big enough/);
    expect(noMountReason([beast('azureDragon')])).toMatch(/not ready/);
  });

  // The walk's figure stands about 2.35 m (riggedModel), its legs hanging about 0.8 m below the hips
  // in the saddle: a seat lower than 1.3 m drags the boots along the ground.
  it('only the big beasts carry anybody, and every one of them carries you clear of the ground', () => {
    const mounts = BEAST_SPECIES.filter((b) => b.mount).map((b) => b.id);
    expect(mounts.sort()).toEqual(['azureDragon', 'baize', 'bloodJiao', 'boneWyvern', 'chaosQiongqi', 'chaosTaotie', 'chaosTaowu', 'ironTortoise', 'netherHound', 'qilin', 'thunderRoc', 'vermilionPhoenix']);
    for (const b of BEAST_SPECIES.filter((x) => x.mount)) {
      const seat = seatHeight({ key: '', species: b.id, name: b.name, ...b.mount! });
      expect(seat, b.id).toBeGreaterThan(1.3);
      expect(seat, b.id).toBeLessThan(2);
    }
  });
});

describe('in the saddle', () => {
  const qilin = mountFor([beast('qilin')], all)!;
  const run = (w: Walker, sec: number) => {
    const from = { ...w.mover };
    for (let i = 0; i < sec * 30; i++) w.tick(1 / 30);
    return Math.hypot(w.mover.x - from.x, w.mover.z - from.z);
  };

  it('goes faster than your own feet, and does not jump', () => {
    const foot = new Walker(siteFor('azureFoothills'));
    const rider = new Walker(siteFor('azureFoothills'));
    rider.mount(qilin);
    for (const w of [foot, rider]) w.hold({ forward: 1, right: 0, sprint: false, jump: false });
    const a = run(foot, 1.5);
    const b = run(rider, 1.5);
    expect(b / a).toBeGreaterThan(RIDE_PACE * 0.85);
    rider.hold({ forward: 0, right: 0, sprint: false, jump: true });
    const ground = rider.mover.y;
    run(rider, 0.3);
    expect(rider.mover.y).toBeCloseTo(ground, 1);
  });

  it('puts you down when something comes for you, or when you strike', () => {
    const w = new Walker(siteFor('azureFoothills'));
    w.mount(qilin);
    w.setThreatened(true);
    w.tick(1 / 30);
    expect(w.riding).toBeNull();
    expect(w.throws).toBe(1);
    w.setThreatened(false);
    w.mount(qilin);
    w.strike(null);
    expect(w.riding).toBeNull();
    expect(w.throws).toBe(1);
  });
});
