import { describe, expect, it } from 'vitest';
import { BIND_XP_SHARE, MAX_BOUND } from '../data/beasts';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { bindCandidates, bindIntoBlocker, bindPlan, bindTarget } from './systems/beasts';

// Atyi: binding a level-one duplicate used the spare up without the Bound count visibly rising. The
// engine did raise it, on whichever beast bindTarget picked; the confirmation never said which. The
// bind now carries the ids the confirmation showed, and does nothing if that one cannot take it.

const beast = (uid: number, xp: number, bound = 0, species = 'jadeRabbit') => ({ uid, species, xp, bound });

function made() {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

const find = (g: Game, uid: number) => g.state.beasts.owned.find((b) => b.uid === uid);

describe('binding into exactly the beast shown', () => {
  it('two unlevelled beasts: the one shown goes Bound 0 → 1, +0 XP, and the spare is gone', () => {
    const g = made();
    g.state.beasts.owned = [beast(1, 0), beast(2, 0)];
    expect(bindPlan(g.state, 2, 1)).toMatchObject({ spareUid: 2, intoUid: 1, boundBefore: 0, boundAfter: 1, xpGain: 0 });
    expect(g.bindBeast(2, 1)).toBe(true);
    expect(find(g, 2)).toBeUndefined();
    expect(find(g, 1)?.bound).toBe(1);
    expect(find(g, 1)?.xp).toBe(0);
    expect(g.state.beasts.owned).toHaveLength(1);
  });

  it('three identical beasts: binds into the one named, not the one bindTarget would pick', () => {
    const g = made();
    g.state.beasts.owned = [beast(1, 0), beast(2, 0), beast(3, 0)];
    expect(bindTarget(g.state, 3)?.uid).toBe(1);
    expect(bindCandidates(g.state, 3).map((b) => b.uid)).toEqual([1, 2]);
    expect(g.bindBeast(3, 2)).toBe(true);
    expect(find(g, 2)?.bound).toBe(1);
    expect(find(g, 1)?.bound).toBe(0);
    expect(find(g, 3)).toBeUndefined();
  });

  it('an active companion takes it in; the companion itself cannot be given up', () => {
    const g = made();
    g.state.abode.rooms.beastPen = 1;
    g.state.beasts.owned = [beast(1, 0, 2), beast(2, 0)];
    g.state.beasts.companions = [1, null, null, null];
    expect(bindTarget(g.state, 2)?.uid).toBe(1);
    expect(bindIntoBlocker(g.state, 1, 2)).toMatch(/at your side/);
    expect(g.bindBeast(1, 2)).toBe(false);
    expect(g.state.beasts.owned).toHaveLength(2);
    expect(g.bindBeast(2, 1)).toBe(true);
    expect(find(g, 1)?.bound).toBe(3);
  });

  it('a capped recipient, or one gone since the confirmation: both beasts are left as they were', () => {
    const g = made();
    g.state.beasts.owned = [beast(1, 500, MAX_BOUND), beast(2, 40), beast(3, 0)];
    expect(bindIntoBlocker(g.state, 2, 1)).toMatch(/all it can/);
    expect(bindPlan(g.state, 2, 1)).toBeNull();
    const before = JSON.stringify(g.state.beasts.owned);
    expect(g.bindBeast(2, 1)).toBe(false);
    expect(g.bindBeast(2, 99)).toBe(false);
    expect(g.bindBeast(2, 2)).toBe(false);
    expect(JSON.stringify(g.state.beasts.owned)).toBe(before);
    // Another kind is not kin.
    g.state.beasts.owned.push(beast(4, 0, 0, 'cloudFox'));
    expect(g.bindBeast(4, 3)).toBe(false);
    expect(g.state.beasts.owned).toHaveLength(4);
  });

  it('a levelled spare gives its share of experience, and the result survives a save and load', () => {
    const g = made();
    g.state.beasts.owned = [beast(1, 0, 1), beast(2, 1000)];
    g.state.skills.beastTaming.xp = 1e7; // a tamer whose limit is well above level one
    const plan = bindPlan(g.state, 2, 1)!;
    expect(plan.xpGain).toBe(1000 * BIND_XP_SHARE);
    expect(plan.levelAfter).toBeGreaterThan(plan.levelBefore);
    expect(g.bindBeast(2, 1)).toBe(true);
    const loaded = deserialize(serialize(g.state));
    expect(loaded.beasts.owned).toEqual([{ uid: 1, species: 'jadeRabbit', xp: 1000 * BIND_XP_SHARE, bound: 2 }]);
  });

  it('pressed twice, it binds once', () => {
    const g = made();
    g.state.beasts.owned = [beast(1, 0), beast(2, 0)];
    expect(g.bindBeast(2, 1)).toBe(true);
    expect(g.bindBeast(2, 1)).toBe(false);
    expect(find(g, 1)?.bound).toBe(1);
  });
});
