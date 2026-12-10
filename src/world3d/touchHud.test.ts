import { describe, expect, it } from 'vitest';
import { beltMarks, cluster, coolingSeconds, FIGHT_LINGER_SEC, gatherVerb, inFight, initials } from './touchHud';
import { canvasDpr } from './smooth';
import { LIGHT_FLOOR, lightFrom } from './sky';

/** The phone's walking controls (touchHud.ts) and the drawing they sit over (smooth.ts, sky.ts). */

const calm = { target: false, threatened: false, storm: false, raid: false };

describe('the phone cluster', () => {
  it('keeps Strike in the corner and Jump above it, in a fight or out of one', () => {
    for (const fighting of [false, true])
      for (const guard of [false, true]) {
        const out = cluster(fighting, { guard, context: true });
        expect(out.find((b) => b.action === 'strike')?.slot).toBe('strike');
        expect(out.find((b) => b.action === 'jump')?.slot).toBe('jump');
      }
  });

  it('shows Roll, Burst and (with a sword) Guard in a fight, the one thing to do out of it', () => {
    expect(cluster(true, { guard: true, context: true }).map((b) => b.action)).toEqual(['strike', 'jump', 'roll', 'burst', 'guard']);
    expect(cluster(true, { guard: false, context: true }).map((b) => b.action)).toEqual(['strike', 'jump', 'roll', 'burst']);
    expect(cluster(false, { guard: true, context: true }).map((b) => b.action)).toEqual(['strike', 'jump', 'context']);
    expect(cluster(false, { guard: true, context: false }).map((b) => b.action)).toEqual(['strike', 'jump']);
  });

  it('stays in its fighting layout a moment after the last sign, then lets go', () => {
    let st = inFight(10, { ...calm, target: true }, 0);
    expect(st).toEqual({ fighting: true, lastSign: 10 });
    st = inFight(10 + FIGHT_LINGER_SEC - 0.1, calm, st.lastSign);
    expect(st.fighting).toBe(true);
    st = inFight(10 + FIGHT_LINGER_SEC + 0.1, calm, st.lastSign);
    expect(st.fighting).toBe(false);
    expect(inFight(5, { ...calm, storm: true }, 0).fighting).toBe(true);
    expect(inFight(5, { ...calm, raid: true }, 0).fighting).toBe(true);
    expect(inFight(5, { ...calm, threatened: true }, 0).fighting).toBe(true);
  });

  it('names what a gathering spot is done with', () => {
    expect(gatherVerb('tree')).toBe('Cut');
    expect(gatherVerb('ore')).toBe('Mine');
    expect(gatherVerb('herb')).toBe('Gather');
  });
});

describe('the belt of arts', () => {
  it('marks each art by its initials, possessives dropped', () => {
    expect(initials("Heaven's Wrath Lightning")).toBe('HW');
    expect(initials('Ten Thousand Swords Return to One')).toBe('TT');
  });

  it('never gives two arts on one belt the same mark', () => {
    const marks = beltMarks(['Cloud-Piercing Thrust', 'Cloud-Parting Palm', 'Sword Qi Crescent', null]);
    expect(marks).toEqual(['CPi', 'CPa', 'SQ', null]);
    const same = beltMarks(['Cloud Piercing', 'Cloud Pierce', null, null]);
    expect(new Set(same.filter(Boolean)).size).toBe(2);
  });

  it('counts a cooling art down in whole seconds and never says 0', () => {
    expect(coolingSeconds(0.2)).toBe(1);
    expect(coolingSeconds(2.1)).toBe(3);
    expect(coolingSeconds(5)).toBe(5);
  });
});

describe('the phone drawing', () => {
  it('draws a phone a little sharper than one pixel per point, in both drawings', () => {
    expect(canvasDpr(true, true, false, true)).toEqual([1, 1.5]);
    expect(canvasDpr(true, false, false, true)).toEqual([1, 2]);
    // Once the walk has eased its sharpness, and in the lightest drawing, one pixel per point.
    expect(canvasDpr(false, true, false, true)).toBe(1);
    expect(canvasDpr(true, true, true, true)).toBe(1);
    // A computer as it was.
    expect(canvasDpr(true, true, false, false)).toBe(1);
    expect(canvasDpr(true, false, false, false)).toEqual([1, 1.5]);
  });

  it('lights the walk from no lower than the floor, keeping the sun\'s bearing', () => {
    const dawn = lightFrom({ x: 0.99, y: 0.12, z: 0.07 });
    expect(dawn.y).toBeCloseTo(LIGHT_FLOOR, 6);
    expect(Math.hypot(dawn.x, dawn.y, dawn.z)).toBeCloseTo(1, 6);
    expect(Math.atan2(dawn.z, dawn.x)).toBeCloseTo(Math.atan2(0.07, 0.99), 6);
    const noon = { x: 0.2, y: 0.9, z: 0.39 };
    expect(lightFrom(noon)).toBe(noon);
  });
});
