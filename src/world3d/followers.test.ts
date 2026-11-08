import { describe, expect, it } from 'vitest';
import { createInitialState } from '../engine/state';
import { FOLLOW_LEASH, followersOf, followSlot, followStep, nearCameraScale } from './followers';

// Who walks with you in the world, and how they keep up (followers.ts).

function state() {
  const s = createInitialState(5, 0);
  s.created = true;
  return s;
}

describe('who walks with you', () => {
  it('is nobody, until you have a companion, a disciple at your side or a beast out', () => {
    expect(followersOf(state())).toEqual([]);
  });

  it('is your Dao companion, the disciple at your side and your beasts, in that order', () => {
    const s = state();
    s.companions.partner = 'linTian';
    s.lineage.disciples = [{ uid: 4, name: 'Su Wan', gender: 'female', grade: 'earth', realm: 2, progress: 0, taughtCount: 0, takenAt: 0, background: 'willowGate', closeness: 60, read: 0, choice: null, timeDate: null }];
    s.lineage.atSide = 4;
    s.abode.rooms = { ...s.abode.rooms, beastPen: 3 };
    s.beasts.owned = [{ uid: 1, species: 'jadeRabbit', xp: 0, bound: 0 }];
    s.beasts.companions[0] = 1;
    const who = followersOf(s);
    expect(who.map((f) => f.kind)).toEqual(['partner', 'disciple', 'beast']);
    expect(who[0].castId).toBe('linTian');
    expect(who[1].name).toBe('Su Wan');
    // A tamed beast is drawn as itself, sized as the wild creature its egg came from.
    expect(who[2].species).toBe('jadeRabbit');
    expect(who[2].monsterId).toBe('spiritRabbit');
  });

  it('leaves out a disciple who is not yet close enough to fight beside you', () => {
    const s = state();
    s.lineage.disciples = [{ uid: 4, name: 'Su Wan', gender: 'female', grade: 'earth', realm: 2, progress: 0, taughtCount: 0, takenAt: 0, background: 'willowGate', closeness: 10, read: 0, choice: null, timeDate: null }];
    s.lineage.atSide = 4;
    expect(followersOf(s)).toEqual([]);
  });
});

describe('keeping up', () => {
  it('stands each one behind you, and turns the places with you', () => {
    const north = followSlot(2, { x: 0, z: 0 }, 0);
    expect(north.z).toBeLessThan(0);
    const east = followSlot(2, { x: 0, z: 0 }, Math.PI / 2);
    expect(east.x).toBeLessThan(0);
    // Two followers never share a place.
    const a = followSlot(0, { x: 0, z: 0 }, 0);
    const b = followSlot(1, { x: 0, z: 0 }, 0);
    expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(1);
  });

  it('walks to its place, and keeps up when you run', () => {
    let f = { x: 0, z: 0, facing: 0, moving: false };
    const slot = { x: 10, z: 0 };
    for (let i = 0; i < 60; i++) f = followStep(f, slot, { speed: 9, facing: 0 }, 1 / 30);
    // Two seconds at a run's pace closes ten metres.
    expect(Math.hypot(f.x - slot.x, f.z - slot.z)).toBeLessThan(0.3);
  });

  it('is simply there when you are too far ahead to catch', () => {
    const f = followStep({ x: 0, z: 0, facing: 0, moving: false }, { x: FOLLOW_LEASH + 5, z: 0 }, { speed: 0, facing: 1 }, 1 / 30);
    expect(f.x).toBe(FOLLOW_LEASH + 5);
    expect(f.facing).toBe(1);
  });

  it('stops in its place and looks where you look', () => {
    let f = { x: 0, z: 0, facing: 0, moving: true };
    for (let i = 0; i < 90; i++) f = followStep(f, { x: 0, z: 0 }, { speed: 0, facing: 1.2 }, 1 / 30);
    expect(f.moving).toBe(false);
    expect(f.facing).toBeCloseTo(1.2, 1);
  });
});

describe('someone right against the camera', () => {
  it('is not drawn, and is whole from a few steps away', () => {
    expect(nearCameraScale(1)).toBe(0);
    expect(nearCameraScale(2.5)).toBeGreaterThan(0);
    expect(nearCameraScale(2.5)).toBeLessThan(1);
    expect(nearCameraScale(4)).toBe(1);
  });
});
